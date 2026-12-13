<%@ page contentType="text/html;charset=UTF-8" pageEncoding="UTF-8" import="rw.braf.lab.Html" %>
<!doctype html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Course details</title></head><body>
<main><h1>Course details</h1>
<% if(Boolean.TRUE.equals(request.getAttribute("found"))) { %>
<p><%= Html.escape((String) request.getAttribute("title")) %></p><p>Available for this fictional demonstration.</p>
<% } else { %>
<p>Course unavailable.</p>
<% } %>
</main></body></html>
