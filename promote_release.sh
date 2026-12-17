#!/usr/bin/env bash
set -euo pipefail

# Promotes (or drops) the dev.testify staging repository that the "Publish package to the Maven
# Central Repository" GitHub Action creates. The OSSRH Staging API has no web interface.
# https://central.sonatype.org/publish/publish-portal-ossrh-staging-api/

API="https://ossrh-staging-api.central.sonatype.com/manual"
NAMESPACE="dev.testify"

usage() {
  cat <<USAGE
Usage: ./promote_release.sh <command> [repository_key]

Commands:
  list                           Show the staging repositories for $NAMESPACE
  deploy [--automatic] [<key>]   Upload a staging repository to the Central Publisher Portal.
                                 You then press Publish at https://central.sonatype.com/publishing
                                 With --automatic, it's released as soon as validation passes.
  drop [<key>]                   Delete a staging repository without publishing it

The key can be left out when there is only one staging repository.

The Maven Central bearer token (base64, in 1Password) is read from MAVEN_CENTRAL_TOKEN,
or prompted for if that isn't set.
USAGE
}

die() {
  echo "Error: $*" >&2
  exit 1
}

# Usage: request <method> <url>. Prints the response body, and fails on any non-2xx status.
request() {
  local response status body
  # The token goes through a config file descriptor so that it never shows up in `ps`.
  response=$(curl --silent --show-error --globoff --connect-timeout 30 \
    --config <(printf 'header = "Authorization: Bearer %s"\n' "$TOKEN") \
    --request "$1" --write-out '\n%{http_code}' "$2") || die "$1 request failed"
  status="${response##*$'\n'}"
  body="${response%$'\n'*}"
  case "$status" in
    2??) printf '%s\n' "$body" ;;
    401 | 403) die "HTTP $status: the token was rejected. $body" ;;
    *) die "HTTP $status: $body" ;;
  esac
}

read_token() {
  TOKEN="${MAVEN_CENTRAL_TOKEN:-}"
  if [ -z "$TOKEN" ]; then
    [ -t 0 ] || die "set MAVEN_CENTRAL_TOKEN, or run this in a terminal to be prompted"
    read -r -s -p "Maven Central bearer token (base64): " TOKEN
    echo >&2
  fi
  [[ "$TOKEN" =~ ^[A-Za-z0-9+/_-]+=*$ ]] || die "the token must be the base64 value, with nothing around it"
}

fetch_repositories() {
  REPOSITORIES=$(request GET "$API/search/repositories?ip=any&profile_id=$NAMESPACE")
  jq -e '.repositories | type == "array"' <<<"$REPOSITORIES" >/dev/null 2>&1 ||
    die "unexpected response: $REPOSITORIES"
}

# Sets KEY to the requested repository, or to the only one there is.
select_repository() {
  local count
  count=$(jq '.repositories | length' <<<"$REPOSITORIES")
  [ "$count" -gt 0 ] || die "there are no staging repositories for $NAMESPACE"

  if [ -z "$KEY" ]; then
    [ "$count" -eq 1 ] || die "there are $count staging repositories, so pass the key of the one you want"
    KEY=$(jq -r '.repositories[0].key' <<<"$REPOSITORIES")
  fi
  jq -e --arg key "$KEY" 'any(.repositories[]; .key == $key)' <<<"$REPOSITORIES" >/dev/null ||
    die "no staging repository has the key $KEY"
}

confirm() {
  local answer
  [ -t 0 ] || die "run this in a terminal: it asks for confirmation"
  read -r -p "$1 [y/N] " answer
  case "$answer" in
    y | Y | yes) ;;
    *) die "cancelled, nothing was changed" ;;
  esac
}

COMMAND="${1:-}"
[ $# -eq 0 ] || shift
KEY=""
PUBLISHING_TYPE="user_managed"

case "$COMMAND" in
  list | deploy | drop) ;;
  -h | --help | help) usage; exit 0 ;;
  *) usage >&2; exit 1 ;;
esac

for arg in "$@"; do
  case "$arg" in
    --automatic)
      [ "$COMMAND" = deploy ] || die "--automatic only applies to deploy"
      PUBLISHING_TYPE="automatic"
      ;;
    -*) die "unknown option $arg" ;;
    *)
      [ "$COMMAND" != list ] || die "list doesn't take a key"
      [ -z "$KEY" ] || die "pass only one repository key"
      KEY="$arg"
      ;;
  esac
done

command -v jq >/dev/null || die "jq is required: brew install jq"

read_token
fetch_repositories
jq . <<<"$REPOSITORIES"

case "$COMMAND" in
  deploy)
    select_repository
    if [ "$PUBLISHING_TYPE" = automatic ]; then
      confirm "Release $KEY to Maven Central? This can't be undone."
    else
      confirm "Upload $KEY to the Central Publisher Portal?"
    fi
    request POST "$API/upload/repository/$KEY?publishing_type=$PUBLISHING_TYPE"
    if [ "$PUBLISHING_TYPE" = automatic ]; then
      echo "Uploaded. It will be released if it passes validation."
      echo "Follow its progress at https://central.sonatype.com/publishing"
    else
      echo "Uploaded, but not released yet."
      echo "Once it's validated, press Publish at https://central.sonatype.com/publishing"
    fi
    ;;
  drop)
    select_repository
    confirm "Permanently drop $KEY?"
    request DELETE "$API/drop/repository/$KEY"
    echo "Dropped $KEY"
    ;;
esac
