# Current setup is minimal effort terraform file to support local env
# Production setup would need additional time a bit of fiddling and mad skilz
terraform {
  required_version = ">= 1.13.5"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.100.0"
    }
  }
}

provider "aws" {
  #! Do not use .env file here as this should only be run against local environment
  access_key                  = "test"
  secret_key                  = "test"
  region                      = "us-east-1"
  skip_credentials_validation = true
  skip_metadata_api_check     = true
  skip_requesting_account_id  = true

  endpoints {
    dynamodb   = "http://localstack:4566"
    opensearch = "http://localstack:4566"
    lambda     = "http://localstack:4566"
    iam        = "http://localstack:4566"
  }
}

resource "aws_dynamodb_table" "url" {
  name         = "Url"
  billing_mode = "PAY_PER_REQUEST"

  hash_key = "shortCode"

  attribute {
    name = "shortCode"
    type = "S"
  }

  attribute {
    name = "originalUrl"
    type = "S"
  }

  global_secondary_index {
    name            = "originalUrl-index"
    hash_key        = "originalUrl"
    projection_type = "ALL"
  }

  ttl {
    attribute_name = "ttl"
    enabled        = true
  }

  stream_enabled   = true
  stream_view_type = "NEW_IMAGE"
}

resource "aws_opensearch_domain" "url-opensearch" {
  domain_name    = "url-opensearch"
  engine_version = "OpenSearch_2.19"

  cluster_config {
    instance_type = "t3.small.search"
  }

  // By default terraform waits for 10m
  // LocalStack OpenSearch instance is up and running in seconds
  timeouts {
    create = "30s"
  }
}

data "aws_iam_policy_document" "lambda_assume_document" {
  statement {
    effect  = "Allow"
    actions = ["sts:AssumeRole"]

    principals {
      type        = "Service"
      identifiers = ["lambda.amazonaws.com"]
    }
  }
}

data "aws_iam_policy_document" "lambda_policy_document" {
  statement {
    effect    = "Allow"
    resources = ["*"]
    actions = [
      "es:ESHttpPut",
      "es:ESHttpPost",
      "es:ESHttpGet",
      "es:ESHttpDelete",
    ]
  }

  statement {
    effect    = "Allow"
    resources = ["arn:aws:logs:*:*:*"]

    actions = [
      "logs:CreateLogGroup",
      "logs:CreateLogStream",
      "logs:PutLogEvents",
    ]
  }
}

resource "aws_iam_role" "lambda_execution_role" {
  name               = "lambda_execution_role"
  assume_role_policy = data.aws_iam_policy_document.lambda_assume_document.json
}

resource "aws_iam_policy" "lambda_execution_policy" {
  name   = "lambda_execution_policy"
  policy = data.aws_iam_policy_document.lambda_policy_document.json
}

resource "aws_iam_role_policy_attachment" "lambda_analytics_api" {
  role       = aws_iam_role.lambda_execution_role.name
  policy_arn = aws_iam_policy.lambda_execution_policy.arn
}

resource "aws_lambda_function" "sync_openserach" {
  function_name = "syncOpenSearch"
  handler       = "index.handler"
  runtime       = "nodejs20.x"
  filename      = "syncOpenSearch.zip"

  role = aws_iam_role.lambda_execution_role.arn
}

resource "aws_lambda_event_source_mapping" "dynamodb_stream_trigger" {
  event_source_arn  = aws_dynamodb_table.url.stream_arn
  function_name     = aws_lambda_function.sync_openserach.arn
  starting_position = "LATEST"

  depends_on = [aws_lambda_function.sync_openserach]
}
