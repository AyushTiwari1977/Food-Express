import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { FaClock, FaHeart, FaShareAlt } from "react-icons/fa";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm"; // for tables, strikethrough, etc.
import PublicLayout from "../components/PublicLayout";
import "../styles/BlogDetail.css";

const BlogDetails = () => {
  const { slug } = useParams();
  const [post, setPost] = useState(null);
  const [likes, setLikes] = useState(245);
  const [liked, setLiked] = useState(false);

  useEffect(() => {
    fetch(`http://127.0.0.1:8000/api/blog/${slug}/`)
      .then(res => res.json())
      .then(data => setPost(data));
  }, [slug]);

  const handleLike = () => {
    if (!liked) {
      setLikes(likes + 1);
      setLiked(true);
    } else {
      setLikes(likes - 1);
      setLiked(false);
    }
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: post.title,
        url: window.location.href
      });
    } else {
      alert("Share functionality not supported in this browser.");
    }
  };

  if (!post) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-primary"></div>
        <p className="mt-2">Loading delicious content...</p>
      </div>
    );
  }

  return (
    <PublicLayout>
      <div className="blog-detail">
        {/* Hero Image */}
        <div
          className="blog-hero"
          style={{ backgroundImage: `url(http://127.0.0.1:8000${post.image})` }}
        >
          <div className="overlay">
            <span className={`badge ${post.post_type === "Recipe" ? "recipe" : "blog"}`}>
              {post.post_type}
            </span>
            <h1>{post.title}</h1>
          </div>
        </div>

        {/* Blog Content */}
        <div className="container blog-content">
          <div className="meta">
            <span><FaClock /> {post.read_time}</span>
            <button className={`like-btn ${liked ? "liked" : ""}`} onClick={handleLike}>
              <FaHeart /> {likes} Likes
            </button>
            <button className="share-btn" onClick={handleShare}>
              <FaShareAlt /> Share
            </button>
          </div>

          {/* Beautiful Content */}
         <div className="blog-markdown">
  <ReactMarkdown remarkPlugins={[remarkGfm]}>
    {post.description}
  </ReactMarkdown>
</div>

        </div>
      </div>
    </PublicLayout>
  );
};

export default BlogDetails;
