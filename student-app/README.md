# Student Register

Stores a student's name and email. Frontend + backend, Dockerised, deployed to EC2 by GitHub Actions.

```
student-app/
├── frontend/                 HTML/CSS/JS page (nginx in Docker)
├── backend/                  Node.js + Express API
├── .github/workflows/ci-cd.yml
├── docker-compose.yml        local run
└── docker-compose.prod.yml   used on EC2 (pulls images from GHCR)
```

## Run locally (no Docker)

```bash
cd backend  && npm install && npm start     # http://localhost:5000
cd frontend && npm install && npm start     # http://localhost:8080
```

## Run locally (Docker)

```bash
docker compose up --build                    # http://localhost:8080
```

## One-time EC2 setup

1. Launch an Ubuntu EC2 instance. In its security group allow inbound **22** (SSH) and **80** (HTTP).
2. Install Docker:
   ```bash
   sudo apt update && sudo apt install -y docker.io docker-compose-v2
   sudo usermod -aG docker ubuntu     # log out and back in
   ```
3. In the GitHub repo go to Settings > Secrets and variables > Actions and add:
   - `EC2_HOST`: the instance public IP or DNS
   - `EC2_USER`: `ubuntu` (or `ec2-user` on Amazon Linux)
   - `EC2_SSH_KEY`: the full contents of your `.pem` private key
4. Settings > Actions > General > Workflow permissions: choose **Read and write permissions**.

## Push to GitHub

```bash
git init
git add .
git commit -m "Student register app"
git branch -M main
git remote add origin https://github.com/<your-username>/<repo>.git
git push -u origin main
```

The push triggers the pipeline: test, build and push both images to GHCR, deploy to EC2, verify.
Then open `http://<EC2_HOST>/`.
