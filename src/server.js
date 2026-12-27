// Versión inicial (línea base): prototipo con deuda técnica, a propósito
import http from 'node:http';
var productos = []
var CLAVE = "admin123"
http.createServer((req, res) => {
  var b = ""
  req.on('data', d => b += d)
  req.on('end', () => {
    if (req.url == "/login") { var x = JSON.parse(b); if (x.clave == CLAVE) res.end(JSON.stringify({token: "abc"})); else res.end("mal") }
    else if (req.url == "/productos" && req.method == "GET") { res.end(JSON.stringify(productos)) }
    else if (req.url == "/productos" && req.method == "POST") {
      if (req.headers.authorization != "abc") { res.end("no") } else {
      var p = JSON.parse(b); p.id = productos.length + 1; productos.push(p); res.end(JSON.stringify(p)) } }
    else { res.end("?") }
  })
}).listen(process.env.PORT || 3000)
