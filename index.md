---
layout: default
title: "Kevin Jung 아카이브"
description: "이곳은 초대 교부들의 글을 한국어로 옮겨 싣는 아카이브입니다. 번역문뿐 아니라, 독자의 이해를 돕기 위해 저자 소개와 작성 당시의 배경도 함께 실었습니다."
---

<div class="home">
  <p class="home-lead"><span data-nosnippet>초대 교회의 순교자들과 교부들이 남긴 글을 원문에서 국문으로 번역하고 모았습니다. 순교자들과 목격자들의 기록은 저와 같은 현대의 성도들에게 깊은 울림을 남깁니다. <a href="{{ '/about/' | relative_url }}">아카이빙을 시작하게 된 계기</a></span></p>
  <h2 class="post-list-heading">문헌</h2>
  <ul class="post-list">
    {% for post in site.posts %}
      {% unless post.in_series %}
      <li>
        <span class="post-meta">{{ post.date | date: "%Y-%m-%d" }}</span>
        <h3><a class="post-link" href="{{ post.url | relative_url }}">{{ post.title | escape }}</a></h3>
        {% if post.summary %}<p>{{ post.summary }}</p>{% else %}<div data-nosnippet>{{ post.excerpt }}</div>{% endif %}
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
