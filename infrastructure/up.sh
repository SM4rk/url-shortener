#!/bin/sh
terraform fmt -write=true
terraform init
terraform apply -auto-approve
