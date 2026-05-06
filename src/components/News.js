import React, { useEffect, useState } from "react";
import InfiniteScroll from "react-infinite-scroll-component";
import Spinner from "./Spinner";
import NewsItems from "./NewsItem";
import PropTypes from 'prop-types'


 const News = (props) => {
 const [articles, setArticles] = useState([]);
 const [loading, setLoading] = useState(true);
 const [totalResult, setTotalResult] = useState(0);
 const [page, setPage] = useState(1);

  const BASE_URL = "https://newsapi.org/v2/top-headlines";

  const capitalizeFirstLetter = (str) => {
    return str.charAt(0).toUpperCase() + str.slice(1);
  };

  const fetchNews = async (pageNumber = 1, append = false) => {
    try {   
    props.setProgress(10);
     const url = `${BASE_URL}?country=${props.country}&category=${props.category}&apiKey=${props.apiKey}&page=${pageNumber}&pageSize=${props.pageSize}`;
     if(!append) setLoading(true);

     const response = await fetch(url)
     props.setProgress(30);

     const data = await response.json();
     props.setProgress(70);

     if (data.status !== "ok"){
        throw new Error ("failed to fetch news");
     }
      
     setArticles((prev) =>
        append ? prev.concat(data.articles) : data.articles
     );
     setTotalResult(data.totalResult);
     setLoading(false);
     props.setProgress(100);
  } catch (error) {
        console.error("Error fetching news:", error)
        setLoading(false);
    }
 }
  
 useEffect(()=>{
    document.title= `${capitalizeFirstLetter(props.category)}- NewsMonkey`
    fetchNews();
    setPage(1);
    //eslint-disable-next-line
 }, [props.category , props.country]);

 const fetchMoreData = async() => {
   const nextPage = page + 1;
   setPage(nextPage);
  await fetchNews(nextPage, true);
 }

 return(
   <>
   <h1 className="text center" style={{margin: "35px 0" , marginTop: "90px"}}>
    NewsMonkey - top {capitalizeFirstLetter(props.category)}  Headlines
   </h1>

   {loading && articles.length === 0 && <Spinner/>}
   
   <InfiniteScroll
   dataLength={articles.length}
   next={fetchMoreData}
   hasMore={articles.length !== totalResult}
   loader={<Spinner/>}
   >
    <div className="container">
    <div className="row">
        {articles.map((article) => (
          <div className="col-md-4" key={`${article.url}-${article.publishedAt}`}>
        <NewsItems
        title={article.title || ""}
        description={article.description || ""}
        imageUrl={article.urlToImage || "ansari.jpg"}
        newUrl={article.url}
        author={article.author || "unknown"}
        date={new Date(article.publishedAt).toLocaleString()}
        source={article.source?.name}
        />
        </div>
       ))}
    </div>
    </div>
   </InfiniteScroll>
   </>
 );
 }

 News.defaultProps = {
country: "in",
category: "general",
pageSize: 6,
 }

 News.prototype = {
    country:PropTypes.string,
    category:PropTypes.string,
    pageSize:PropTypes.number,
    setProgress:PropTypes.func
 }
 export default News