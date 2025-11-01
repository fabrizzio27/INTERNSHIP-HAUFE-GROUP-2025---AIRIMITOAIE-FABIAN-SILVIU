import { useState, useEffect } from "react";
import axios from "axios";
import CommunityPost from "./CommunityPost";

export default function CommunityFeed({ apiBase }) {
  const [posts, setPosts] = useState([]);

  useEffect(() => {
    fetchPosts();
  }, []);

  const fetchPosts = async () => {
    try {
      const response = await axios.get(`${apiBase}/api/posts`);
      setPosts(response.data.posts);
    } catch (err) {
      console.error("Failed to fetch posts", err);
    }
  };

  return (
    <div className="mt-8">
      <h2 className="text-2xl font-bold text-gray-900 mb-4">Community Feed</h2>
      {posts.length === 0 ? (
        <p className="text-gray-600">No posts yet. Be the first to share!</p>
      ) : (
        <div className="space-y-6">
          {posts.map((post) => (
            <CommunityPost key={post.id} post={post} apiBase={apiBase} />
          ))}
        </div>
      )}
    </div>
  );
}
