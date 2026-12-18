# frozen_string_literal: true
require "rails_helper"

describe "GitHub Featured theme", type: :system, allow_network: ["raw.githubusercontent.com"] do
  fab!(:admin)
  let(:feed_url) { "https://raw.githubusercontent.com/fnalways/olares-community-content/preview-data/featured.json" }

  def install_component(source:, url: feed_url)
    theme = Fabricate(:theme)
    component = RemoteTheme.import_theme_from_directory(ENV.fetch("OLARES_FEATURED_THEME_PATH"))
    component.update_setting(:featured_source, source)
    component.update_setting(:featured_feed_url, url)
    component.update_setting(:track_forum_clicks, false)
    theme.add_relative_theme!(:child, component)
    theme.set_default!
  end

  it "renders the public GitHub feed without a server plugin, with optional discussion and original card layout" do
    data = JSON.parse(File.read(Rails.root.join("tmp/featured-feed.json")))
    cards = data.fetch("cards")
    expect(cards.length).to be > 0
    install_component(source: "github")
    sign_in(admin)
    page.current_window.resize_to(1440, 1000)
    visit "/"
    expect(page).to have_css(".oc-featured-card", count: cards.length)
    cards.each_with_index do |card, index|
      within(".oc-featured-card:nth-child(#{index + 1})") do
        expect(page).to have_css("h3", text: card.fetch("title"))
        expect(page).to have_css(".oc-featured-image[href='#{card.fetch("url")}']")
        if card["discussion_url"].blank?
          expect(page).to have_no_css(".oc-discussion-link")
        else
          expect(page).to have_css(".oc-discussion-link")
        end
      end
    end
    expect(page).to have_no_css(".oc-featured-manage")
    expect(page).to have_no_css(".oc-featured-note")
    expect(page).to have_css(".oc-featured-image img", count: cards.length)
    try_until_success do
      expect(page.evaluate_script("Array.from(document.querySelectorAll('.oc-featured-image img')).every(img => img.complete && img.naturalWidth > 0)")).to eq(true)
    end
    ratio = page.evaluate_script("(() => { const r = document.querySelector('.oc-featured-image').getBoundingClientRect(); return r.width / r.height; })()")
    expect(ratio).to be_within(0.02).of(16.0 / 9)
    page.save_screenshot(Rails.root.join("tmp/featured-github-desktop.png"))
    page.current_window.resize_to(390, 844)
    expect(page).to have_css(".oc-featured-controls")
    page.save_screenshot(Rails.root.join("tmp/featured-github-mobile.png"))
  end

  it "keeps the default settings cards when GitHub is not selected" do
    install_component(source: "settings", url: "https://invalid.example/feed.json")
    visit "/"
    expect(page).to have_css(".oc-featured-card", count: 3)
    expect(page).to have_css(".oc-featured-card h3", text: "Manage Olares with Lares")
    expect(page).to have_no_css(".oc-featured-note")
  end

  it "reports a failed feed to the admin without reviving old cards" do
    install_component(source: "github", url: "https://raw.githubusercontent.com/fnalways/olares-community-content/preview-data/missing.json")
    sign_in(admin)
    visit "/"
    expect(page).to have_css(".oc-featured-note", text: "Could not load Featured")
    expect(page).to have_no_css(".oc-featured-card")
  end
end
