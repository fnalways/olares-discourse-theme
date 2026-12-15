import Component from "@glimmer/component";
// Core's single mobile avatar is replaced by the combined group. Private messages keep core behavior.
export default class OlaresMobileAvatar extends Component {
  get retainOriginal() { return this.args.outletArgs.topic?.isPrivateMessage; }
  <template>{{#if this.retainOriginal}}{{yield}}{{/if}}</template>
}
