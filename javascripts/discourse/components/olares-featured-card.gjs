import Component from "@glimmer/component";
import { tracked } from "@glimmer/tracking";
import { action } from "@ember/object";
import { on } from "@ember/modifier";

export default class OlaresFeaturedCard extends Component {
  @tracked failedImage = "";
  get image() { return this.failedImage === this.args.item.image ? "" : this.args.item.image; }
  @action imageFailed() { this.failedImage = this.args.item.image; }

  <template>
    <article class="oc-featured-card" data-oc-label={{@item.title}}>
      <a class="oc-featured-image" href={{@item.url}} aria-label={{@item.title}}>
        {{#if this.image}}
          <img src={{this.image}} alt={{@item.imageAlt}} width="1200" height="675" loading="lazy" decoding="async" {{on "error" this.imageFailed}} />
        {{else}}
          <span class="oc-image-fallback" aria-hidden="true">{{@item.title}}</span>
        {{/if}}
        {{#if @item.videoId}}
          <span class="oc-video-indicator" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z" /></svg></span>
        {{/if}}
      </a>
      <h3><a href={{@item.url}}>{{@item.title}}</a></h3>
      {{#if @item.discussionUrl}}
        <a class="oc-discussion-link" href={{@item.discussionUrl}}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h16v12H9l-5 4z" /></svg>
          {{@discussionLabel}}
        </a>
      {{/if}}
    </article>
  </template>
}
