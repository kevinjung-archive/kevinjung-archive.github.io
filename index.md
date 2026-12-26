---
layout: default
---

<div class="home">
  <p class="home-lead">초대 교부들의 편지와 순교 기록을 원문에서 한국어로 옮겼습니다. 순교자들이 직접 남긴 글들은 지금도 우리 영혼에 울림을 줍니다. <a href="{{ '/about/' | relative_url }}">아카이빙을 시작하게 된 계기</a></p>
  <h2 class="post-list-heading">문헌</h2>
  <ul class="post-list">
    {% for post in site.posts %}
      {% unless post.in_series %}
      <li>
        <span class="post-meta">{{ post.date | date: "%Y-%m-%d" }}</span>
        <h3><a class="post-link" href="{{ post.url | relative_url }}">{{ post.title | escape }}</a></h3>
        {% if post.summary %}<p>{{ post.summary }}</p>{% else %}{{ post.excerpt }}{% endif %}
        {% assign cat = post.categories | first %}
        {% assign author = site.data.authors | where: "name", cat | first %}
        {% if author and site.categories[cat] %}
          {% assign works = site.categories[cat] | where_exp: "p", "p.in_series" | sort: "date" %}
          {% if works.size > 0 %}
          <ul class="post-works">
            {% for w in works %}<li><a href="{{ w.url | relative_url }}">{{ w.title | remove_first: author.prefix }}</a></li>{% endfor %}
          </ul>
          {% endif %}
        {% endif %}
      </li>
      {% endunless %}
    {% endfor %}
  </ul>
</div>
