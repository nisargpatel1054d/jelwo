import React, { useEffect, useState } from 'react'
import './ReadMore.css'
import axios from "axios";

const recentPosts = [
  { date: "MAR 10, 2025", title: "Jewels as unique as your journey", image: "img/read1.avif" },
  { date: "MAR 12, 2025", title: "Bridal sparkle for timeless ceremonies", image: "img/read2.avif" },
  { date: "MAR 15, 2025", title: "Everyday gold pieces with elegant detail", image: "img/read3.avif" },
];

const ReadMore = () => {
  const [search, setSearch] = useState("");
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [newsletterStatus, setNewsletterStatus] = useState("");
  const [commentForm, setCommentForm] = useState({ name: "", email: "", message: "" });
  const [commentStatus, setCommentStatus] = useState("");
  const [comments, setComments] = useState([]);

  const filteredPosts = recentPosts.filter((post) =>
    post.title.toLowerCase().includes(search.toLowerCase())
  );

  useEffect(() => {
    axios
      .get(`${import.meta.env.VITE_API_URL}/customers/comments/list`)
      .then((res) => setComments(res.data))
      .catch(() => setComments([]));
  }, []);

  const handleNewsletterSubscribe = async () => {
    try {
      const res = await axios.post(`${import.meta.env.VITE_API_URL}/customers/newsletter`, {
        email: newsletterEmail,
        source: "read-more-sidebar",
      });
      setNewsletterStatus(res.data.message);
      setNewsletterEmail("");
    } catch (error) {
      setNewsletterStatus(error.response?.data?.message || "Subscription failed");
    }
  };

  const handleCommentSubmit = async (e) => {
    e.preventDefault();

    try {
      const res = await axios.post(`${import.meta.env.VITE_API_URL}/customers/comments`, commentForm);
      setCommentStatus(res.data.message);
      setComments([res.data.comment, ...comments]);
      setCommentForm({ name: "", email: "", message: "" });
    } catch (error) {
      setCommentStatus(error.response?.data?.message || "Unable to post comment");
    }
  };

  return (
    <div>
        <div class="container-section read-more pt-4 pb-4">
             <div class="text-center text-white">
                <div><p>HOME-NEWS</p></div>
                <div><h1>News</h1></div>
             </div>
        </div>
        <div class="container-section " >
              <div class="row p-3">
                      <div class="col-12 col-lg-3 p-3 order-2 order-lg-1 ">
                        <div class="read-left ">
                            <div class="input">
                                <input type="text" placeholder="Search" value={search} onChange={(e) => setSearch(e.target.value)}/>
                                <div class="search"><i class="fa-solid fa-magnifying-glass"></i></div>
                            </div>
                            <div class="recent">
                                <h6 class="mt-3 mb-3 fs-4">Recent posts</h6>
                                {filteredPosts.map((post) => (
                                  <div key={post.title} class=" d-flex justify-content-center align-items-center gap-3  pt-3 pb-3">
                                      <div class="w-50 "><img class="w-100 read1 " src={post.image} alt=""/></div>
                                      <div>
                                          <span class="text-secondary">{post.date}</span>
                                          <h6 class="fs-5 mt-3">{post.title}</h6>
                                      </div>
                                  </div>
                                ))}
                            </div>
                            <div class="tag">
                                <h3 class="mt-2 ">Tags</h3>
                                <ul class="list-unstyled order-list1 d-flex gap-1 flex-wrap ">
                                    <li>JEWELRY</li>
                                    <li>BLOG</li>
                                    <li>BRIDAL</li>
                                    <li>DIAMOND</li>
                                    <li>HANDCRAFTED</li>
                                </ul>
                            </div>
                            <div><h3 class="mt-3 mb-3">Newslatter</h3></div>
                            <div class="input">
                                <input type="email" placeholder="Enter your email" value={newsletterEmail} onChange={(e) => setNewsletterEmail(e.target.value)}/>
                                <div class="search" onClick={handleNewsletterSubscribe}><i class="fa-regular fa-envelope"></i></div>
                            </div>
                            {newsletterStatus && <p className='text-danger mt-2'>{newsletterStatus}</p>}
                            <div class="insat-card pt-4 pb-2">
                                <div class="insta-card">
                                    <div><img class="w-100" src="img/insta1.avif" alt=""/></div>
                                    <div><img class="w-100" src="img/insta2.avif" alt=""/></div>
                                    <div><img class="w-100" src="img/insta3.avif" alt=""/></div>
                                    <div><img class="w-100" src="img/insta4.jpg" alt=""/></div>
                                    <div><img class="w-100" src="img/insta5.avif" alt=""/></div>
                                    <div><img class="w-100" src="img/insta6.avif" alt=""/></div>
                                </div>
                            </div>
                        </div>
                      </div> 
                      <div class=" col-12 col-lg-9 p-3 order-1 order-lg-2">
                        <div>
                            <div class="jelwo-img">
                              <img class="w-100 jel" src="img/jelwobanner.webp" alt=""/>
                            </div>
                            <div class="mt-4 mb-4">
                                <span class="fs-4">Mar 02, 2025 / By Andrew johns / {comments.length} comments</span>
                                <h1 class="mt-3 mb-3">Crafted for the moments that matter.</h1>
                                <span>As part of our mission, we design jewelry that celebrates milestones, traditions, and personal style. Each piece is meant to feel intimate, memorable, and crafted with lasting elegance.</span><br/><br/>
                                <span>Jewelry is not just an accessory. It carries memory, sentiment, and identity. The right piece becomes part of your story and shines with meaning long after the moment has passed.</span>
                            </div>
                            <div class="d-flex gap-4 article mt-5 mb-5">
                                <div class="article-img"><img class="w-100 art-img" src="img/artical-des2.webp" alt=""/></div>
                                <div class="article-img"><img class="w-100 art-img" src="img/articledesk2.jpg" alt=""/></div>
                            </div>
                            <div>
                                <h2 class="mt-2 mb-2"><i>Every memorable celebration deserves a piece that feels timeless, personal, and beautifully made.</i></h2><br/><br/>
                                <span>Fine jewelry brings together craftsmanship, symbolism, and beauty. From a solitaire ring to a handcrafted necklace, every design adds presence and polish to the moments that matter most.</span>
                                <div>
                                 <div class="tag mt-4 mb-4">
                                    <ul class="list-unstyled order-list1 d-flex gap-4 flex-wrap ">
                                     <li>JEWELRY</li>
                                     <li>BLOG</li>
                                     <li>BRIDAL</li>
                                     <li>DIAMOND</li>
                                     <li>HANDCRAFTED</li>
                                   </ul>
                                 </div>
                               </div>
                            </div>
                            <form onSubmit={handleCommentSubmit} class="border-top">
                                <h4 class="mt-3 mb-3">Leave a comment</h4>
                                <div class="name mt-2 mb-2">
                                    <label htmlFor="comment-name">Name*</label>
                                    <input id="comment-name" type="text" placeholder="Name" value={commentForm.name} onChange={(e) => setCommentForm({ ...commentForm, name: e.target.value })}/>
                                </div>
                                <div class="name mt-2 mb-2">
                                    <label htmlFor="comment-email">Email address*</label>
                                    <input id="comment-email" type="text" placeholder="Email address" value={commentForm.email} onChange={(e) => setCommentForm({ ...commentForm, email: e.target.value })}/>
                                </div>
                                 <div class="name mt-2 mb-2">
                                    <label htmlFor="comment-message">Message*</label><br/>
                                   <textarea id="comment-message" rows="4" value={commentForm.message} onChange={(e) => setCommentForm({ ...commentForm, message: e.target.value })}></textarea>
                                </div>
                                <div>
                                    <button class="post" type="submit">POST COMMENT</button>
                                </div>
                                {commentStatus && <p className='text-danger mt-3'>{commentStatus}</p>}
                            </form>
                            <div className='mt-4'>
                              <h5>Recent comments</h5>
                              {comments.map((comment) => (
                                <div key={comment._id} className='border-bottom py-2'>
                                  <strong>{comment.name}</strong>
                                  <p className='m-0 text-secondary'>{comment.message}</p>
                                </div>
                              ))}
                            </div>
                        </div>
                      </div> 
              </div>
        </div>
    </div>
  )
}

export default ReadMore
