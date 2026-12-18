import Component from "@glimmer/component";
import { tracked } from "@glimmer/tracking";
import { service } from "@ember/service";
import { ajax } from "discourse/lib/ajax";
import { featuredEndpoint, pluginFeatured } from "../lib/olares-featured-source";
import { action } from "@ember/object";
import { on } from "@ember/modifier";
import { registerDestructor } from "@ember/destroyable";
import { modifier } from "ember-modifier";
import getURL from "discourse/lib/get-url";
import { i18n } from "discourse-i18n";
import { cleanFeatured } from "../lib/olares-community";
import OlaresFeaturedCard from "./olares-featured-card";

export default class OlaresFeatured extends Component {
  @service currentUser;
  @tracked remoteItems = [];
  @tracked loadFailed = false;
  @tracked loading = false;
  @tracked overflow = false;
  @tracked atStart = true;
  @tracked atEnd = false;
  @tracked position = 1;
  rail = null;

  constructor() {
    super(...arguments);
    registerDestructor(this, () => { this.rail = null; });
    this.loadItems();
  }
  get items() {
    return settings.featured_source === "settings" ? cleanFeatured(settings.featured_items, getURL("/")) : this.remoteItems;
  }
  get canManage() { return Boolean(this.currentUser?.can_manage_olares_featured); }
  get manageUrl() { return getURL("/olares-featured/manage"); }
  get pluginMode() { return settings.featured_source !== "settings"; }
  get previewOnly() { return settings.featured_source === "plugin_preview"; }
  async loadItems() {
    if (!settings.show_featured) return;
    const endpoint = featuredEndpoint(settings.featured_source, this.canManage);
    if (!endpoint) return;
    this.loading = true;
    try {
      const data = await ajax(endpoint);
      if (!this.isDestroying && !this.isDestroyed) this.remoteItems = pluginFeatured(data, getURL("/"));
    } catch {
      if (!this.isDestroying && !this.isDestroyed) this.loadFailed = true;
    } finally {
      if (!this.isDestroying && !this.isDestroyed) this.loading = false;
    }
  }
  get visible() { return settings.show_featured && (this.items.length > 0 || this.canManage); }
  get heading() { return settings.featured_heading; }
  get discussionLabel() { return settings.discussion_label; }
  get previousLabel() { return i18n(themePrefix("featured.previous")); }
  get nextLabel() { return i18n(themePrefix("featured.next")); }
  get positionLabel() { return i18n(themePrefix("featured.position"), { current: this.position, total: this.items.length }); }

  observeRail = modifier(element => {
    this.rail = element;
    let frame;
    const update = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(() => this.sync()); };
    const observer = new ResizeObserver(update);
    observer.observe(element);
    element.addEventListener("scroll", update, { passive: true });
    update();
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      element.removeEventListener("scroll", update);
      if (this.rail === element) this.rail = null;
    };
  });

  sync() {
    const rail = this.rail;
    if (!rail) return;
    const max = rail.scrollWidth - rail.clientWidth;
    const offset = Math.abs(rail.scrollLeft);
    this.overflow = max > 2;
    this.atStart = offset < 2;
    this.atEnd = offset >= max - 2;
    const cards = [...rail.children];
    const step = cards.length > 1 ? Math.abs(cards[1].offsetLeft - cards[0].offsetLeft) : rail.clientWidth;
    this.position = Math.min(cards.length, Math.max(1, Math.round(offset / Math.max(step, 1)) + 1));
  }
  move(delta) {
    const rail = this.rail;
    if (!rail) return;
    const cards = [...rail.children];
    const step = cards.length > 1 ? Math.abs(cards[1].offsetLeft - cards[0].offsetLeft) : rail.clientWidth;
    const direction = getComputedStyle(rail).direction === "rtl" ? -1 : 1;
    rail.scrollBy({ left: delta * step * direction, behavior: "auto" });
    this.sync();
  }
  @action previous() { this.move(-1); }
  @action next() { this.move(1); }
  @action keydown(event) {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    if (event.key === "Home" || event.key === "End") {
      const direction = getComputedStyle(this.rail).direction === "rtl" ? -1 : 1;
      this.rail.scrollTo({ left: event.key === "Home" ? 0 : this.rail.scrollWidth * direction, behavior: "auto" });
      this.sync();
    } else {
      const rtl = getComputedStyle(this.rail).direction === "rtl";
      this.move((event.key === "ArrowRight" ? 1 : -1) * (rtl ? -1 : 1));
    }
  }

  <template>
    {{#if this.visible}}
      <section class="oc-featured" aria-label={{this.heading}}>
        <div class="oc-featured-heading">
          <h2>{{this.heading}}</h2>
          {{#if this.canManage}}<a class="oc-featured-manage" href={{this.manageUrl}}>{{i18n (themePrefix "featured.manage")}}</a>{{/if}}
          {{#if this.overflow}}
            <div class="oc-featured-controls" {{on "keydown" this.keydown}}>
              <span class="oc-featured-position" aria-live="polite" aria-atomic="true">{{this.positionLabel}}</span>
              <button type="button" class="oc-rail-button" aria-label={{this.previousLabel}} aria-disabled={{this.atStart}} {{on "click" this.previous}}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12H4m6-6-6 6 6 6" /></svg></button>
              <button type="button" class="oc-rail-button" aria-label={{this.nextLabel}} aria-disabled={{this.atEnd}} {{on "click" this.next}}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16m-6-6 6 6-6 6" /></svg></button>
            </div>
          {{/if}}
        </div>
        {{#if this.canManage}}
          {{#if this.previewOnly}}<p class="oc-featured-note">{{i18n (themePrefix "featured.preview")}}</p>{{/if}}
          {{#if this.loadFailed}}<p class="oc-featured-note" role="status">{{i18n (themePrefix "featured.load_failed")}}</p>{{/if}}
          {{#if this.loading}}<p class="oc-featured-note" role="status">{{i18n (themePrefix "featured.loading")}}</p>{{/if}}
        {{/if}}
        <div class="oc-featured-rail" {{this.observeRail}}>
          {{#each this.items key="key" as |item|}}<OlaresFeaturedCard @item={{item}} @discussionLabel={{this.discussionLabel}} />{{/each}}
        </div>
      </section>
    {{/if}}
  </template>
}
