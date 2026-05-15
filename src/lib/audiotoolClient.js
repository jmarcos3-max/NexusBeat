import { audiotool } from "@audiotool/nexus";

const CLIENT_ID = import.meta.env.VITE_AUDIOTOOL_CLIENT_ID || "nexus-beat-app";
const REDIRECT_URL = window.location.origin + "/";

let _client = null;
let _initPromise = null;

export async function getAudiotoolClient() {
  if (_client) return _client;
  if (_initPromise) return _initPromise;

  _initPromise = audiotool({
    clientId: CLIENT_ID,
    redirectUrl: REDIRECT_URL,
    scope: "project:write",
  }).then((at) => {
    _client = at;
    return at;
  });

  return _initPromise;
}

export function resetClient() {
  _client = null;
  _initPromise = null;
}