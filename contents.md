---
layout: page
title: 문헌 목록
permalink: /contents/
---

{% for author in site.data.authors %}
{% assign author_posts = site.categories[author.name] %}
{% if author_posts %}
{% assign author_posts = author_posts | sort: "date" %}
## {{ author.name }}

<ul>
{% for post in author_posts %}
  <li><a href="{{ post.url | relative_url }}">{{ post.title | remove_first: author.prefix }}</a></li>
{% endfor %}
</ul>
{% endif %}
{% endfor %}
