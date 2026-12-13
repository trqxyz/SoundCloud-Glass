use scd_native_ui::{UiIcon, WidgetCtx};
use scd_paint::{Palette, Rect};

use crate::i18n::text;
use crate::model::MiniPlayerModel;
use crate::scene::bezel_clickthrough::draw_clickthrough_bar;
use crate::scene::bezel_game::{draw_game_compact_bezel, draw_game_full_bezel};
use crate::scene::bezel_parts::{WinBtnTone, chip_width, push_chip, push_grip, push_win_btn};
use crate::scene::colors::DeckColors;
use crate::slots::{LayoutVariant, MiniPlayerLayout, SlotId};

pub(crate) fn draw_bezel(
    ctx: &mut WidgetCtx<'_>,
    layout: &MiniPlayerLayout,
    model: &MiniPlayerModel,
    dc: &DeckColors,
    pal: &Palette,
    is_macos: bool,
) {
    if model.click_through {
        draw_clickthrough_bar(ctx, layout, model, dc, is_macos);
        return;
    }

    match layout.variant {
        LayoutVariant::Normal => draw_normal_bezel(ctx, layout, model, dc, pal),
        LayoutVariant::GameFull => draw_game_full_bezel(ctx, layout, model, dc, pal),
        LayoutVariant::GameCompact => draw_game_compact_bezel(ctx, layout, model, dc, pal),
    }
}

fn draw_normal_bezel(
    ctx: &mut WidgetCtx<'_>,
    layout: &MiniPlayerLayout,
    model: &MiniPlayerModel,
    dc: &DeckColors,
    pal: &Palette,
) {
    let cx = layout.chrome.chassis_rect.x;
    let cy = layout.chrome.chassis_rect.y;
    let mut chip_x = layout
        .rect(SlotId::QualityBadge)
        .map(|r| r.x)
        .unwrap_or(cx + 24.0);
    let chip_y = layout
        .rect(SlotId::QualityBadge)
        .map(|r| r.y)
        .unwrap_or(cy + 12.0);
    let chip_h = 16.0;

    if model.offline {
        let lbl = text(model.lang, "offline");
        let w = chip_width(&lbl);
        push_chip(
            ctx,
            "telemetry-offline",
            Rect::new(chip_x, chip_y, w, chip_h),
            &lbl,
            dc.danger_fg,
            dc.danger_bg,
            dc.danger_border,
            None,
            pal,
        );
    } else if let Some(track) = &model.track {
        if (track.rate - 1.0).abs() > 0.01
            && let Some(r_slot) = layout.slot(SlotId::RateBadge)
        {
            let lbl = format_rate(track.rate);
            let w = chip_width(&lbl);
            push_chip(
                ctx,
                SlotId::RateBadge.as_str(),
                Rect::new(chip_x, chip_y, w, chip_h),
                &lbl,
                ctx.tokens.muted,
                dc.key_top,
                dc.key_border,
                Some(&r_slot.style),
                pal,
            );
            chip_x += w + 5.0;
        }
        if track.ab_loop.is_some()
            && let Some(ab_slot) = layout.slot(SlotId::AbBadge)
        {
            let w = chip_width("A-B");
            push_chip(
                ctx,
                SlotId::AbBadge.as_str(),
                Rect::new(chip_x, chip_y, w, chip_h),
                "A-B",
                dc.active_fg,
                dc.active_bg,
                dc.active_border,
                Some(&ab_slot.style),
                pal,
            );
        }
    }

    if let Some(grip) = layout.slot(SlotId::Grip) {
        push_grip(ctx, grip.rect, &grip.style, dc, pal);
    }

    if let Some(slot) = layout.slot(SlotId::GameToggle) {
        let lbl = text(model.lang, "game_mode_enter");
        push_win_btn(
            ctx,
            dc,
            pal,
            SlotId::GameToggle,
            slot.rect,
            6.0,
            UiIcon::Gamepad,
            13.0,
            &lbl,
            WinBtnTone::Highlighted,
            &slot.style,
        );
    }
    if let Some(slot) = layout.slot(SlotId::OpenMain) {
        let lbl = text(model.lang, "open_app");
        push_win_btn(
            ctx,
            dc,
            pal,
            SlotId::OpenMain,
            slot.rect,
            6.0,
            UiIcon::OpenExternal,
            12.0,
            &lbl,
            WinBtnTone::Ghost,
            &slot.style,
        );
    }
    if let Some(slot) = layout.slot(SlotId::Close) {
        let lbl = text(model.lang, "close");
        push_win_btn(
            ctx,
            dc,
            pal,
            SlotId::Close,
            slot.rect,
            6.0,
            UiIcon::Close,
            11.0,
            &lbl,
            WinBtnTone::Ghost,
            &slot.style,
        );
    }
}

fn format_rate(rate: f64) -> String {
    let rounded = (rate * 100.0).round() / 100.0;
    if (rounded - rounded.round()).abs() < 1e-3 {
        format!("{}x", rounded.round() as i64)
    } else if ((rounded * 10.0) - (rounded * 10.0).round()).abs() < 1e-3 {
        format!("{rounded:.1}x")
    } else {
        format!("{rounded:.2}x")
    }
}
