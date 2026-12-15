import Component from "@glimmer/component";
import { i18n } from "discourse-i18n";
export default class OlaresPinnedLabel extends Component {
  get visible() { return this.args.outletArgs.topic?.pinned; }
  get label() { return i18n(themePrefix("topics.pinned")); }
  <template>{{#if this.visible}}<span class="oc-pinned-label">{{this.label}}</span>{{/if}}</template>
}
