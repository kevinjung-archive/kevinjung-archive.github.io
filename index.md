---
layout: default
---

<div class="home">
  <p class="home-lead">초대 교부들의 편지와 순교 기록을 원문에서 한국어로 옮겨 모읍니다. 순교가 아득하게 느껴지는 시대이지만, 순교를 앞둔 이들이 직접 남긴 글은 지금도 우리 영혼에 울림을 줍니다. <a href="{{ '/about/' | relative_url }}">이 아카이브를 시작한 까닭</a></p>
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
