import Component from "@glimmer/component";
import { service } from "@ember/service";
import getURL from "discourse/lib/get-url";
import { isHomeUrl } from "../lib/olares-community";
import OlaresFeatured from "./olares-featured";

export default class OlaresHome extends Component {
  @service router;
  get visible() { return isHomeUrl(this.router.currentURL, getURL("/")); }
  get copy() { return settings; }
  get newTopicUrl() { return getURL("/new-topic"); }
  <template>
    {{#if this.visible}}
      <div class="oc-home">
        {{#if this.copy.show_home_intro}}
          <section class="oc-home-intro" aria-label={{this.copy.home_title}}>
            <div><h1>{{this.copy.home_title}}</h1><p>{{this.copy.home_description}}</p></div>
            <a class="oc-start-topic" href={{this.newTopicUrl}}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>{{this.copy.start_discussion_label}}</a>
          </section>
        {{/if}}
        <OlaresFeatured />
      </div>
    {{/if}}
  </template>
}
