---
layout: default
---

<div class="home">
  <h2 class="post-list-heading">문헌</h2>
  <ul class="post-list">
    {% for post in site.posts %}
      {% unless post.in_series %}
      <li>
        <span class="post-meta">{{ post.date | date: "%Y-%m-%d" }}</span>
        <h3><a class="post-link" href="{{ post.url | relative_url }}">{{ post.title | escape }}</a></h3>
        {{ post.excerpt }}
      </li>
      {% endunless %}
    {% endfor %}
  </ul>
</div>
