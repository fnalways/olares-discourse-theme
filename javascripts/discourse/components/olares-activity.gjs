import Component from "@glimmer/component";
export default class OlaresActivity extends Component {
  get username() { return this.args.outletArgs.topic?.lastPosterUser?.username; }
  <template>
    {{#if this.username}}<span class="oc-activity-person">{{this.username}}</span>{{/if}}
  </template>
}
