use scd_native_ui::{MenuRowSpec, UiIcon, WidgetCtx, menu_row, separator, t};
use scd_paint::Rect;

use crate::native_menu::actions::NativeMenuModel;
use crate::native_menu::quality::draw_quality_row;

pub const SEP_HEIGHT: f32 = 13.0;
pub const METRIC_HEIGHT: f32 = 38.0;
pub const CHIP_HEIGHT: f32 = 28.0;
pub const QUALITY_HEIGHT: f32 = 33.0;
pub const ROW_HEIGHT: f32 = 29.0;

pub(crate) fn draw_quality_section(
    ctx: &mut WidgetCtx<'_>,
    model: &NativeMenuModel,
    width: f32,
    mut y: f32,
) -> f32 {
    if !model.logged_in {
        return y;
    }
    separator(ctx, "sep-quality", 14.0, y + 6.0, width - 28.0);
    y += SEP_HEIGHT;

    draw_quality_row(ctx, model, width, y);
    y + QUALITY_HEIGHT
}

pub(crate) fn draw_actions_section(
    ctx: &mut WidgetCtx<'_>,
    model: &NativeMenuModel,
    width: f32,
    mut y: f32,
    hover_mini_demo: bool,
) -> f32 {
    separator(ctx, "sep-actions", 14.0, y + 6.0, width - 28.0);
    y += SEP_HEIGHT;

    let mini_lbl = t(model.lang, "tray.mini");
    menu_row(
        ctx,
        MenuRowSpec {
            id: "act-mini",
            rect: Rect::new(6.0, y, width - 12.0, ROW_HEIGHT),
            icon: Some(UiIcon::MiniPlayer),
            icon_tint: None,
            label: &mini_lbl,
            value: None,
            dot: model.mini_player_open.then_some(ctx.tokens.accent),
            checked: Some(model.mini_player_open),
            force_hover: hover_mini_demo,
            a11y_name: &mini_lbl,
        },
    );
    y += ROW_HEIGHT + 2.0;

    let settings_lbl = t(model.lang, "tray.settings");
    menu_row(
        ctx,
        MenuRowSpec {
            id: "act-settings",
            rect: Rect::new(6.0, y, width - 12.0, ROW_HEIGHT),
            icon: Some(UiIcon::Settings),
            icon_tint: None,
            label: &settings_lbl,
            value: None,
            dot: None,
            checked: None,
            force_hover: false,
            a11y_name: &settings_lbl,
        },
    );
    y += ROW_HEIGHT + 2.0;

    separator(ctx, "sep-quit", 14.0, y + 6.0, width - 28.0);
    y += SEP_HEIGHT;

    let quit_lbl = t(model.lang, "tray.quit");
    menu_row(
        ctx,
        MenuRowSpec {
            id: "act-quit",
            rect: Rect::new(6.0, y, width - 12.0, ROW_HEIGHT),
            icon: Some(UiIcon::Quit),
            icon_tint: None,
            label: &quit_lbl,
            value: None,
            dot: None,
            checked: None,
            force_hover: false,
            a11y_name: &quit_lbl,
        },
    );
    y + ROW_HEIGHT + 8.0
}
