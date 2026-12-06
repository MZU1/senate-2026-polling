terraform {
  required_version = ">= 1.6.0"
  required_providers {
    cloudflare = {
      source  = "cloudflare/cloudflare"
      version = ">= 5.5.0, < 6.0.0"
    }
  }
}

variable "cloudflare_zone_id" {
  type        = string
  description = "Cloudflare zone ID for the dedicated staging API hostname."
}

variable "api_hostname" {
  type        = string
  description = "Dedicated staging API hostname, e.g. api-staging.example.com."
}
