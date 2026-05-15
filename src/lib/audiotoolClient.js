import { audiotool } from "@audiotool/nexus";

const CLIENT_ID = "3151d834-502c-456a-b1ea-5aed6fccbf55";
const REDIRECT_URL = window.location.origin + "/";

let _client = null;
let _initPromise = null;

export async function getAudiotoolClient() {
  if (_client) return _client;
  if (_initPromise) return _initPromise;

  _initPromise = audiotool({
    clientId: CLIENT_ID,
    redirectUrl: REDIRECT_URL,
    scope: "user:read project:write preset:read",
  }).then((at) => {
    _client = at;
    _initPromise = null;
    return at;
  });

  return _initPromise;
}

export function resetClient() {
  _client = null;
  _initPromise = null;
}