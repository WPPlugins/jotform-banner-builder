=== Jotform Banner Builder ===
Contributors: jotform
Tags: banner, coupon, countdown, promotion, email
Requires at least: 6.5
Tested up to: 7.2
Requires PHP: 8.0
Stable tag: 1.0.4
License: GPLv2 or later
License URI: https://www.gnu.org/licenses/gpl-2.0.html

Create banners with images, video, coupons, countdowns and email signup. Preview before connecting Jotform, then embed with a block or shortcode.

== Description ==

Design banners in WordPress with the [Jotform Banner service](https://www.jotform.com/website-widgets/banner/). Choose a style, customize your content, colors and layout, and check the live preview. Use images from your Media Library or a public URL.

You can design and preview before signing in. An HTTPS website and a Jotform account are required to publish and manage saved banners. Jotform stores and renders your published banners and processes signup submissions. Your Jotform plan limits apply to this hosted service, and published banners need an internet connection.

== Installation ==

1. Install and activate Jotform Banner Builder, then open its WordPress admin menu.
2. Select Create new widget, choose a style and customize your banner.
3. Select Publish and connect Jotform. Your draft is restored after sign-in; select Publish again.
4. Add the Jotform Banner Builder block and select your banner, or paste its shortcode into a Shortcode block or the Classic Editor.

== External services ==

Opening the plugin requests styles from https://api.jotform.com/website-widgets/templates/ and gallery thumbnails from www.jotform.com or cdn.jotfor.ms. It also loads Jotform's hosted preview. The plugin interface, scripts, styles and widget icon are included locally. The preview at https://www.jotform.com/website-widget-renderer/ receives your banner settings, text and media URLs as you edit, even before sign-in. These public catalog and preview endpoints are used for all accounts; avoid confidential content.

Publishing opens Jotform OAuth with the plugin name and your site's origin. Full-access approval allows widget and form management. WordPress stores your draft, account credential and published banner records. Account requests send the credential, widget IDs, names and settings to https://api.jotform.com (including /user and /website-widgets endpoints); account operations and published embeds use your verified public, regional or Enterprise service.

Pages with a banner load Jotform's embed script and hosted content, sending the widget ID and normal browser data such as IP address, browser type and referrer. Email signups go directly to your Jotform form and appear in Jotform Tables; previews simulate submissions. Provide a privacy notice and obtain consent where required. See [Jotform Terms](https://www.jotform.com/terms/) and [Privacy Policy](https://www.jotform.com/privacy/).

Your design may also load images, fonts or video from your media host, Unsplash, YouTube or Vimeo. These services may receive browser data and set cookies. See [Unsplash Terms](https://unsplash.com/terms) and [Privacy](https://unsplash.com/privacy), [YouTube Terms](https://www.youtube.com/static?template=terms) and [Google Privacy](https://policies.google.com/privacy), and [Vimeo Terms](https://vimeo.com/terms) and [Privacy](https://vimeo.com/privacy).

Uninstalling removes local plugin data. Hosted widgets, forms, submissions and account access remain in Jotform; Media Library files remain in WordPress.

== Screenshots ==

1. Announce campaigns, offers and events with a banner and a clear call to action.
2. Customize banner colors and design settings to match your website.
3. Promote travel deals and seasonal campaigns with image backgrounds.
4. Combine coupon codes and calls to action to guide visitors toward your offers.
5. Choose your content, customize your style and embed your banner on your website.

== Changelog ==

= 1.0.4 =
* Rename the plugin to Jotform Banner Builder and update its block and shortcode names.

= 1.0.3 =
* Update the plugin name and package identity.
* Include the widget icon locally and clarify the hosted service requirements.

= 1.0.2 =
* Align translations and the plugin package with the banner-builder directory name.

= 1.0.1 =
* Fix translation domain compatibility with the WordPress.org plugin directory.

= 1.0.0 =
* Initial release with live preview, style selection, block and shortcode.
