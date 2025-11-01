from fastapi import FastAPI, HTTPException, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel
from typing import List, Optional, Dict, Any
import uvicorn
from code_reviewer import CodeReviewer
import traceback

app = FastAPI(title="AI Code Review Assistant", version="1.0.0")

# middleware pentru cors
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://localhost:3001", 
        "http://localhost:3002",
        "http://localhost:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


reviewer = CodeReviewer()

# In-memory storage
posts_db = []
comments_db = []
post_id_counter = 0
comment_id_counter = 0

class CodeReviewRequest(BaseModel):
    code: str
    filename: Optional[str] = None
    language: Optional[str] = None
    baseline_code: Optional[str] = None 
    guidelines: Optional[List[str]] = None  
    review_dimensions: Optional[List[str]] = None  

class PostCodeRequest(BaseModel):
    code: str
    filename: str
    review_result: Dict[str, Any]
    author: str = "Anonymous"

class CommentRequest(BaseModel):
    post_id: int
    author: str
    content: str

class GitHubRepoRequest(BaseModel):
    repo_url: str
    branch: str = "main"

class CommentReply(BaseModel):
    comment_id: str
    reply: str

class FixRequest(BaseModel):
    finding_id: str
    action: str  

@app.get("/")
async def root():
    return {"message": "AI Code Review Assistant API", "status": "running"}

@app.get("/health")
async def health():
    return {"status": "healthy", "llm_available": reviewer.check_llm_availability()}

@app.post("/api/review")
async def review_code(request: CodeReviewRequest):
    """Perform code review on provided code"""
    try:
        result = reviewer.review_code(
            code=request.code,
            filename=request.filename,
            language=request.language,
            baseline_code=request.baseline_code,
            guidelines=request.guidelines,
            review_dimensions=request.review_dimensions
        )
        return JSONResponse(content=result)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Review failed: {str(e)}")

@app.post("/api/review/file")
async def review_file(file: UploadFile = File(...)):
    """Review code from uploaded file"""
    try:
        code = await file.read()
        code_str = code.decode('utf-8')
        result = reviewer.review_code(
            code=code_str,
            filename=file.filename
        )
        return JSONResponse(content=result)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Review failed: {str(e)}")

@app.post("/api/review/github")
async def review_github_repo(request: GitHubRepoRequest):
    """Review code from GitHub repository"""
    try:
        import git
        import tempfile
        import shutil
        from pathlib import Path
        
        # Clean URL - remove /blob/branch/file if present
        repo_url = request.repo_url
        if "/blob/" in repo_url:
            repo_url = repo_url.split("/blob/")[0]
        if "/tree/" in repo_url:
            repo_url = repo_url.split("/tree/")[0]
        repo_url = repo_url.rstrip('/')
        
        # Clone repo to temp directory
        with tempfile.TemporaryDirectory() as temp_dir:
            # Try different branch names
            branch_names = [request.branch, "master", "main"]
            repo = None
            last_error = None
            
            for branch in branch_names:
                try:
                    repo = git.Repo.clone_from(repo_url, temp_dir, branch=branch, depth=1)
                    break
                except Exception as e:
                    last_error = e
                    continue
            
            if not repo:
                raise Exception(f"Could not clone repository. Make sure it's public. Error: {last_error}")
            
            # Find all code files
            code_files = []
            extensions = ['.py', '.js', '.jsx', '.java', '.cpp', '.c']
            
            for ext in extensions:
                code_files.extend(Path(temp_dir).rglob(f'*{ext}'))
            
            # Review each file
            results = []
            for file_path in code_files[:10]:  # Limit to 10 files for speed
                try:
                    code = file_path.read_text(encoding='utf-8')
                    relative_path = file_path.relative_to(temp_dir)
                    
                    review = reviewer.review_code(
                        code=code,
                        filename=str(relative_path)
                    )
                    
                    results.append({
                        "file": str(relative_path),
                        "review": review,
                        "code": code
                    })
                except Exception as e:
                    continue
            
            return JSONResponse(content={
                "repo_url": repo_url,
                "files_reviewed": len(results),
                "results": results
            })
    except Exception as e:
        error_msg = str(e)
        if "not found" in error_msg.lower():
            raise HTTPException(status_code=404, detail="Repository not found. Use format: https://github.com/username/repo")
        raise HTTPException(status_code=500, detail=f"GitHub review failed: {error_msg}")

@app.post("/api/review/git-staged")
async def review_git_staged():
    """Review staged git changes"""
    try:
        result = reviewer.review_git_staged()
        return JSONResponse(content=result)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Git review failed: {str(e)}")

@app.post("/api/fix")
async def apply_fix(request: FixRequest):
    """Apply automatic fix or show diff"""
    try:
        result = reviewer.generate_fix(
            finding_id=request.finding_id,
            action=request.action
        )
        return JSONResponse(content=result)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Fix generation failed: {str(e)}")

@app.post("/api/comment/reply")
async def reply_to_comment(reply: CommentReply):
    """Add reply to a review comment"""
    try:
        result = reviewer.add_comment_reply(
            comment_id=reply.comment_id,
            reply=reply.reply
        )
        return JSONResponse(content=result)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Reply failed: {str(e)}")

@app.get("/api/guidelines")
async def get_guidelines():
    """Get available coding guidelines"""
    return JSONResponse(content=reviewer.get_available_guidelines())

@app.post("/api/guidelines/import")
async def import_guidelines(file: UploadFile = File(...)):
    """Import custom guidelines"""
    try:
        content = await file.read()
        result = reviewer.import_guidelines(content.decode('utf-8'))
        return JSONResponse(content=result)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Guideline import failed: {str(e)}")

@app.get("/api/stats")
async def get_stats():
    """Get usage statistics and token counts"""
    return JSONResponse(content=reviewer.get_usage_stats())

# Community Features
@app.post("/api/posts")
async def create_post(request: PostCodeRequest):
    """Share code review with the community"""
    global post_id_counter
    try:
        from datetime import datetime
        post_id_counter += 1
        post = {
            "id": post_id_counter,
            "code": request.code,
            "filename": request.filename,
            "review_result": request.review_result,
            "author": request.author,
            "timestamp": datetime.now().isoformat(),
            "comments_count": 0
        }
        posts_db.append(post)
        return JSONResponse(content={"success": True, "post_id": post_id_counter, "message": "Code posted successfully!"})
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to post: {str(e)}")

@app.get("/api/posts")
async def get_posts():
    """Get all shared code reviews"""
    # Return posts in reverse chronological order
    return JSONResponse(content={"posts": sorted(posts_db, key=lambda x: x["id"], reverse=True)})

@app.get("/api/posts/{post_id}")
async def get_post(post_id: int):
    """Get a specific post"""
    post = next((p for p in posts_db if p["id"] == post_id), None)
    if not post:
        raise HTTPException(status_code=404, detail="Post not found")
    
    # Get comments for this post
    post_comments = [c for c in comments_db if c["post_id"] == post_id]
    return JSONResponse(content={"post": post, "comments": post_comments})

@app.post("/api/posts/{post_id}/comments")
async def add_comment(post_id: int, request: CommentRequest):
    """Add a comment to a post"""
    global comment_id_counter
    try:
        from datetime import datetime
        post = next((p for p in posts_db if p["id"] == post_id), None)
        if not post:
            raise HTTPException(status_code=404, detail="Post not found")
        
        comment_id_counter += 1
        comment = {
            "id": comment_id_counter,
            "post_id": post_id,
            "author": request.author,
            "content": request.content,
            "timestamp": datetime.now().isoformat()
        }
        comments_db.append(comment)
        
        # Update comment count
        post["comments_count"] += 1
        
        return JSONResponse(content={"success": True, "comment": comment})
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to add comment: {str(e)}")

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)

