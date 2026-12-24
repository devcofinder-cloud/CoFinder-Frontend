import api from "../lib/axios"


export const createPost = (data: FormData) => {
  return api.post("/posts", data);
};
export const getMyPosts = ()=>{
    return api.get('/posts/my-post')
}


export const updatePost = (
  postId: string,
  data: {
    content?: string;
    visibility?: "public" | "private";
    tags?: string[];
  }
) => {
  return api.patch(`/posts/${postId}`, data);
};

export const extractPostTags = async (content: string, maxTags = 12) => {
  const response = await api.post("/posts/extract-tags", { content, maxTags });
  return response.data;
};

export const getScopedTags = async (
  scope: "public" | "mine" = "public",
  limit = 30
) => {
  const response = await api.get("/posts/tags", {
    params: { scope, limit },
  });
  return response.data;
};

export const getSimilarPosts = async (
  postId: string,
  minOverlap = 2,
  limit = 6
) => {
  const response = await api.get(`/posts/${postId}/similar`, {
    params: { minOverlap, limit },
  });
  return response.data;
};

export const deletePost = (id:String)=>{
    return api.delete(`/posts/${id}`)
}


export const getPostById = (id:String)=>{
    return api.get(`/posts/${id}`)
}


export const toggleSavePost = async (postId: string) => {
  const response = await api.post(
    `/posts/${postId}/save`
  );

  return response.data;
};

export const getSavedPosts = async () => {
  const response = await api.get("/posts/saved");

  return response.data;
};

export const getPostVotes = async (postId:string) => {
    const response = await api.get(`/posts/${postId}/votes`);
    return response.data;
};

export const togglePostUpvote = async (postId:string) => {
    const response = await api.post(`/posts/${postId}/upvote`);
    return response.data;
};

export const togglePostDownvote = async (postId: string) => {
    const response = await api.post(`/posts/${postId}/downvote`);
    return response.data;
};


export const fetchRecentlyPosted = async (page = 1, limit = 10) => {
  const response = await api.get(
    `/posts/recently-posted?page=${page}&limit=${limit}`
  );
  return response.data;
};