# infrastructure/terraform/main.tf

provider "aws" {
  region = "us-east-1"
}

resource "aws_s3_bucket" "audit_logs" {
  bucket = "fintelligence-audit-logs"
}

resource "aws_s3_bucket_public_access_block" "audit_logs" {
  bucket = aws_s3_bucket.audit_logs.id

  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}

# ---------------------------------------------------------
# Python Worker Deployment (AWS Fargate)
# ---------------------------------------------------------

resource "aws_ecs_cluster" "workers" {
  name = "fintelligence-workers-cluster"
}

# ECR Repositories for the 3 worker types
resource "aws_ecr_repository" "backtest_worker" {
  name                 = "backtest-worker"
  image_tag_mutability = "MUTABLE"
}

resource "aws_ecr_repository" "mirofish_worker" {
  name                 = "mirofish-worker"
  image_tag_mutability = "MUTABLE"
}

resource "aws_ecr_repository" "compliance_worker" {
  name                 = "compliance-worker"
  image_tag_mutability = "MUTABLE"
}

# (Further configuration for IAM roles, Task Definitions, and ECS Services would go here)

# ---------------------------------------------------------
# Data Infrastructure (Placeholders)
# ---------------------------------------------------------
# QuestDB (Placeholder)
# ClickHouse (Placeholder)
# Supabase (Placeholder)
