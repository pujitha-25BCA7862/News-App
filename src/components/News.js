import React, { useEffect, useState } from "react";
import NewsItem from "./NewsItem";
import Spinner from "./Spinner";
import PropTypes from "prop-types";
import InfiniteScroll from "react-infinite-scroll-component";

const News = (props) => {
  const [articles, setArticles] = useState([]);
  const [page, setPage] = useState(1);
  const [totalResult, setTotalResult] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  ///document.title = `${capitalizeFirstLetter(props.category)}-NewsMonkey`;

  const capitalizeFirstLetter = (val) => {
    return String(val).charAt(0).toUpperCase() + String(val).slice(1);
  };
  const updateNews = async () => {
    try {
      setError("");
      props.setProgress(10);

      const url = `https://newsapi.org/v2/top-headlines?country=${props.country}&category=${props.category}&apiKey=${props.apiKey}&page=${page}&pageSize=${props.pageSize}`;

      const response = await fetch(url);

      props.setProgress(30);

      const parseData = await response.json();

      if (!response.ok || parseData.status === "error") {
        const message = parseData.message || "Failed to fetch news";
        throw new Error(`${message} (HTTP ${response.status})`);
      }

      props.setProgress(70);

      setArticles(Array.isArray(parseData.articles) ? parseData.articles : []);
      setTotalResult(parseData.totalResults || 0);

      props.setProgress(100);
    } catch (error) {
      console.error("Error fetching news:", error);
      setError(error instanceof Error ? error.message : "Failed to fetch news");
      setArticles([]);
      setTotalResult(0);
    } finally {
      props.setProgress(100);
      setLoading(false);
    }
  };
  useEffect(() => {
    updateNews();
  }, []);
  const handleNextClick = async () => {
    setPage(page + 1);
    updateNews();
  };
  const handlePreviousClick = async () => {
    setPage(page - 1);
    updateNews();
  };
  const fetchMoreData = async () => {
    try {
      const nextPage = page + 1;
      const url = `https://newsapi.org/v2/top-headlines?country=${props.country}&category=${props.category}&apiKey=${props.apiKey}&page=${nextPage}&pageSize=${props.pageSize}`;
      const response = await fetch(url);
      const parsedData = await response.json();

      if (!response.ok || parsedData.status === "error") {
        const message = parsedData.message || "Failed to fetch more news";
        throw new Error(`${message} (HTTP ${response.status})`);
      }

      setError("");
      setPage(nextPage);
      setArticles((currentArticles) =>
        currentArticles.concat(
          Array.isArray(parsedData.articles) ? parsedData.articles : []
        )
      );
      setTotalResult(parsedData.totalResults || 0);
    } catch (error) {
      console.error("Error fetching more news:", error);
      setError(error instanceof Error ? error.message : "Failed to fetch more news");
    }
  };

  return (
    <div
      style={{
        backgroundColor: props.mode.background,
        color: props.mode.color,
      }}
    >
      <h2
        className="my-5"
        style={{
          textAlign: "center",
          paddingTop: "50px",
          color: props.mode.color,
        }}
      >
        NewsMonkey - Top {capitalizeFirstLetter(props.category)} Headlines
      </h2>
      {loading && <Spinner />}
      {error && (
        <div className="alert alert-danger container" role="alert">
          Unable to load news: {error}
        </div>
      )}
      <InfiniteScroll
        dataLength={articles.length}
        next={fetchMoreData}
        hasMore={articles.length < totalResult}
        loader={<Spinner />}
        endMessage={
          <p style={{ textAlign: "center", color: props.mode.color }}>
            All items loaded.
          </p>
        }
      >
        <div className="container">
          <div className="row">
            {articles.map((element) => {
              return (
                <div className="col-md-3 mx-3" key={element.url}>
                  <NewsItem
                    title={element.title ? element.title : ""}
                    description={element.description ? element.description : ""}
                    imageUrl={element.urlToImage}
                    newsUrl={element.url}
                    author={!element.author ? "unknown" : element.author}
                    date={element.publishedAt}
                    source={element.source.name}
                    mode={props.mode}
                  />
                </div>
              );
            })}
          </div>
        </div>
      </InfiniteScroll>
      {/*<div className="container d-flex justify-content-between">
          <button
            disabled={this.state.page <= 1}
            type="button"
            className="btn btn-dark mx-3"
            onClick={this.handlePreviousClick}
          >
            &larr; Previous
          </button>
          <button
            disabled={
              this.state.page + 1 >
              Math.ceil(this.state.totalResults / props.pageSize)
            }
            type="button"
            className="btn btn-dark mx-3"
            onClick={this.handleNextClick}
          >
            Next &rarr;
          </button>
        </div>*/}
    </div>
  );
};

News.defaultProps = {
  country: "us",
  pageSize: 6,
  category: "general",
};
News.propTypes = {
  country: PropTypes.string,
  pageSize: PropTypes.number,
  category: PropTypes.string,
};

export default News;
