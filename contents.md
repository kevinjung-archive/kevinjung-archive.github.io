---
layout: page
title: 문헌 목록
permalink: /contents/
---

{% for author in site.data.authors %}
{% assign posts = site.categories[author.name] | sort: "date" %}
{% if posts.size > 0 %}
## {{ author.name }}

<ul>
{% for post in posts %}
  <li><a href="{{ post.url | relative_url }}">{{ post.title | remove_first: author.prefix }}</a></li>
{% endfor %}
</ul>
{% endif %}
{% endfor %}
