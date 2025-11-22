// Install dependencies: npm i express body-parser
const express = require("express");
const bodyParser = require("body-parser");

const app = express();
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.json());

// In-memory DB
let blogs = [];

app.get("/", (req, res) => {
  res.send(`
  <!DOCTYPE html>
  <html>
  <head>
    <title>Desi Blog App</title>
    <style>
      body { font-family: 'Segoe UI', sans-serif; background: #f7f7f7; }
      .container { max-width: 800px; margin: auto; padding: 20px; }
      h1 { text-align: center; color: #ff5722; }
      input, textarea { display: block; width: 100%; margin: 5px 0; padding: 10px; border-radius: 5px; border: 1px solid #ccc; }
      button { padding: 10px 20px; margin-top: 5px; cursor: pointer; border-radius: 5px; }
      .btn-create { background: #ff5722; color: white; border: none; }
      .btn-comment { background: #4caf50; color: white; border: none; }
      .blog-card { background: white; padding: 15px; margin: 10px 0; border-radius: 10px; box-shadow: 0 2px 5px rgba(0,0,0,0.2); }
      .comment-section input { width: calc(50% - 10px); margin-right: 10px; margin-top: 5px; padding: 5px; }
      .comments p { margin: 3px 0; }
    </style>
  </head>
  <body>
    <div class="container">
      <h1>Desi Medium Blog</h1>
      <h2>Create Blog</h2>
      <input id="user" placeholder="Your Name" />
      <input id="title" placeholder="Blog Title" />
      <textarea id="text" placeholder="Blog Text"></textarea>
      <button class="btn-create" onclick="createBlog()">Post Blog</button>
      <hr />
      <h2>Blogs</h2>
      <div id="blogs"></div>
    </div>

    <script>
      let blogs = ${JSON.stringify(blogs)};

      function renderBlogs() {
        const container = document.getElementById("blogs");
        container.innerHTML = "";
        blogs.forEach((b, i) => {
          let blogDiv = document.createElement("div");
          blogDiv.className = "blog-card";
          blogDiv.innerHTML = \`
            <h3>\${b.title}</h3>
            <p>\${b.text}</p>
            <small>By: \${b.user}</small>
            <div class="comments">\${b.comments.map(c => "<p><b>"+c.user+":</b> "+c.comment+"</p>").join("")}</div>
            <div class="comment-section">
              <input id="commentUser\${i}" placeholder="Your Name" />
              <input id="commentText\${i}" placeholder="Comment" />
              <button class="btn-comment" onclick="addComment(\${i})">Add Comment</button>
            </div>
          \`;
          container.appendChild(blogDiv);
        });
      }

      function createBlog() {
        const user = document.getElementById("user").value;
        const title = document.getElementById("title").value;
        const text = document.getElementById("text").value;
        if(!user || !title || !text){ alert("Fill all fields!"); return; }
        fetch("/blogs", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ user, title, text })
        })
        .then(res => res.json())
        .then(data => { blogs = data; renderBlogs(); document.getElementById("user").value=""; document.getElementById("title").value=""; document.getElementById("text").value=""; });
      }

      function addComment(index) {
        const user = document.getElementById("commentUser"+index).value;
        const comment = document.getElementById("commentText"+index).value;
        if(!user || !comment){ alert("Fill all fields!"); return; }
        fetch("/blogs/"+index+"/comments", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ user, comment })
        })
        .then(res => res.json())
        .then(data => { blogs = data; renderBlogs(); });
      }

      renderBlogs();
    </script>
  </body>
  </html>
  `);
});

// API endpoints
app.post("/blogs", (req, res) => {
  const { user, title, text } = req.body;
  blogs.push({ user, title, text, comments: [] });
  res.json(blogs);
});

app.post("/blogs/:index/comments", (req, res) => {
  const index = req.params.index;
  const { user, comment } = req.body;
  blogs[index].comments.push({ user, comment });
  res.json(blogs);
});

app.listen(5000, () => console.log("Server running on http://localhost:5000"));