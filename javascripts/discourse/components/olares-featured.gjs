import Component from "@glimmer/component";
import { tracked } from "@glimmer/tracking";
import { action } from "@ember/object";
import { service } from "@ember/service";
import { on } from "@ember/modifier";
import { registerDestructor } from "@ember/destroyable";
import { modifier } from "ember-modifier";
import getURL from "discourse/lib/get-url";
import { i18n } from "discourse-i18n";
import { cleanFeatured, canManageFeatured, loadFeaturedTopics } from "../lib/olares-community";
import OlaresFeaturedCard from "./olares-featured-card";

export default class OlaresFeatured extends Component {
  @service currentUser;
  @tracked topicItems = [];
  @tracked loading = false;
  @tracked failed = false;
  @tracked overflow = false;
  @tracked atStart = true;
  @tracked atEnd = false;
  @tracked position = 1;
  rail = null;
  request = null;
  disposed = false;
  lastLoad = 0;

  constructor() {
    super(...arguments);
    const refresh = () => {
      if (!this.loading && Date.now() - this.lastLoad > 30000) this.reload();
    };
    window.addEventListener("focus", refresh);
    registerDestructor(this, () => {
      this.disposed = true;
      this.request?.abort();
      this.rail = null;
      window.removeEventListener("focus", refresh);
    });
    this.reload();
  }
  get postBased() { return settings.featured_source === "topics"; }
  get categoryId() { return Number(settings.featured_category_id); }
  get canManage() { return this.postBased && canManageFeatured(this.currentUser, settings.featured_editor_group); }
  get manageUrl() { return this.categoryId > 0 ? getURL(`/c/${this.categoryId}`) : null; }
  get items() { return this.postBased ? this.topicItems : cleanFeatured(settings.featured_items, getURL("/")); }
  get showTools() { return settings.show_featured && this.canManage; }
  get showStatus() { return settings.show_featured && this.postBased && (this.loading || this.failed || (this.canManage && !this.items.length)); }
  get manageLabel() { return i18n(themePrefix("featured.manage")); }
  get retryLabel() { return i18n(themePrefix("featured.retry")); }
  get statusLabel() {
    if (!this.categoryId) return i18n(themePrefix("featured.setup"));
    if (this.loading) return i18n(themePrefix("featured.loading"));
    if (this.failed) return i18n(themePrefix("featured.error"));
    return i18n(themePrefix("featured.empty"));
  }
  @action async reload() {
    if (!settings.show_featured || !this.postBased || !this.categoryId || this.disposed) return;
    this.request?.abort();
    const controller = new AbortController();
    this.request = controller;
    this.loading = true;
    this.failed = false;
    this.topicItems = [];
    this.lastLoad = Date.now();
    const timeout = setTimeout(() => controller.abort(), 20000);
    try {
      const items = await loadFeaturedTopics({
        categoryId: this.categoryId, base: getURL("/"), origin: window.location.origin,
        signal: controller.signal,
        parseHtml: html => new DOMParser().parseFromString(html, "text/html"),
      });
      if (!this.disposed && this.request === controller) this.topicItems = items;
    } catch {
      controller.abort();
      if (!this.disposed && this.request === controller) this.failed = true;
    } finally {
      clearTimeout(timeout);
      if (!this.disposed && this.request === controller) this.loading = false;
    }
  }
  get visible() { return settings.show_featured && this.items.length > 0; }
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
    {{#if this.showTools}}
      {{#if this.manageUrl}}<div class="oc-featured-tools"><a href={{this.manageUrl}}>{{this.manageLabel}}</a></div>{{/if}}
    {{/if}}
    {{#if this.showStatus}}
      <div class="oc-featured-status" role="status">
        {{this.statusLabel}}
        {{#if this.failed}}<button type="button" class="btn btn-small" {{on "click" this.reload}}>{{this.retryLabel}}</button>{{/if}}
      </div>
    {{/if}}
    {{#if this.visible}}
      <section class="oc-featured" aria-label={{this.heading}}>
        <div class="oc-featured-heading">
          <h2>{{this.heading}}</h2>
          {{#if this.overflow}}
            <div class="oc-featured-controls" {{on "keydown" this.keydown}}>
              <span class="oc-featured-position" aria-live="polite" aria-atomic="true">{{this.positionLabel}}</span>
              <button type="button" class="oc-rail-button" aria-label={{this.previousLabel}} aria-disabled={{this.atStart}} {{on "click" this.previous}}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12H4m6-6-6 6 6 6" /></svg></button>
              <button type="button" class="oc-rail-button" aria-label={{this.nextLabel}} aria-disabled={{this.atEnd}} {{on "click" this.next}}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16m-6-6 6 6-6 6" /></svg></button>
            </div>
          {{/if}}
        </div>
        <div class="oc-featured-rail" {{this.observeRail}}>
          {{#each this.items key="key" as |item|}}<OlaresFeaturedCard @item={{item}} @discussionLabel={{this.discussionLabel}} />{{/each}}
        </div>
      </section>
    {{/if}}
  </template>
}
