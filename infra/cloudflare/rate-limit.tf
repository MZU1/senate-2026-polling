# IMPORTANT: Cloudflare allows one zone entry-point ruleset per phase.
# Import/manage the existing http_ratelimit ruleset before applying this resource;
# do not apply blindly to a zone with existing rules.
resource "cloudflare_ruleset" "grok_analysis_rate_limit" {
  zone_id     = var.cloudflare_zone_id
  name        = "Election Center staging API rate limits"
  description = "Protect the billable Grok election analysis endpoint at the Cloudflare edge."
  kind        = "zone"
  phase       = "http_ratelimit"

  rules = [{
    ref         = "grok_analysis_post_ip_limit"
    description = "Limit billable Grok election brief requests per source IP."
    expression  = "http.host eq \"${var.api_hostname}\" and http.request.method eq \"POST\" and http.request.uri.path eq \"/api/analysis/election-brief\""
    action      = "block"
    ratelimit = {
      characteristics     = ["ip.src", "cf.colo.id"]
      period              = 600
      requests_per_period = 3
      mitigation_timeout  = 600
    }
    logging = {
      enabled = true
    }
  }]
}
