// CloudFront Function, viewer-request (cloudfront-js-2.0). Only one function is allowed per event,
// so every redirect rule must live here.
// 1) www.sensorselection.com -> sensorselection.com (301)
// 2) /path/ -> /path/index.html ; /path (no extension) -> 301 to /path/
var APEX = 'sensorselection.com';

function handler(event) {
  var request = event.request;
  var host = request.headers.host ? request.headers.host.value : '';
  var uri = request.uri;

  if (host === 'www.' + APEX) {
    var qs = buildQuery(request.querystring);
    return redirect('https://' + APEX + uri + qs);
  }

  if (uri.endsWith('/')) {
    request.uri = uri + 'index.html';
  } else if (uri.lastIndexOf('.') <= uri.lastIndexOf('/')) {
    return redirect(uri + '/' + buildQuery(request.querystring));
  }
  return request;
}

function redirect(location) {
  return { statusCode: 301, statusDescription: 'Moved Permanently', headers: { location: { value: location } } };
}

function buildQuery(qs) {
  var parts = [];
  for (var key in qs) {
    var entry = qs[key];
    if (entry.multiValue) {
      for (var i = 0; i < entry.multiValue.length; i++) parts.push(key + '=' + entry.multiValue[i].value);
    } else {
      parts.push(key + '=' + entry.value);
    }
  }
  return parts.length ? '?' + parts.join('&') : '';
}
