"""Modelos de datos compartidos entre módulos.

El contenido generado por la IA (VideoContent) y la línea de tiempo (Timeline) son
los únicos contratos entre etapas: la IA no produce código, solo datos que se validan
aquí y que las plantillas HTML interpretan.
"""

from __future__ import annotations

from typing import Literal

from pydantic import BaseModel, Field, field_validator, model_validator

Category = Literal["ciencia", "historia", "misterio", "finanzas", "curiosidades"]
# Estilos visuales: uno por categoría más estilos temáticos que se pueden elegir aparte.
Style = Literal["ciencia", "historia", "misterio", "finanzas", "curiosidades", "oceano", "anime"]
SceneRole = Literal["hook", "development", "surprise", "closing"]
SceneType = Literal["title", "statement", "big_number", "list", "comparison", "chart", "icon_fact", "cta",
                    "illustration", "timeline", "cartoon", "scene3d"]
# Escenas 3D con Three.js (templates/runtime/three-scenes.js).
Model3D = Literal["ball", "room", "pool", "pyramid", "earth",
                  # Galápagos (templates/runtime/galapagos-3d.js), a pantalla completa
                  "gal_map", "gal_ages", "gal_hotspot", "gal_plate", "gal_volcano", "gal_drift", "gal_conveyor",
                  "gal_flyover", "gal_seamounts", "gal_life", "gal_beagle", "gal_final", "gal_outro",
                  "and_hook", "and_avenue", "and_rise", "and_cotopaxi", "and_final", "and_outro", "and_globe",
                  "sub_plates", "sub_push", "sub_melt", "sub_rise", "sub_row",
                  # Espacio (espacio-3d.js), cielo (cielo-3d.js) y Canal de Panamá (panama-3d.js)
                  "luna_hook", "luna_myth", "luna_half", "luna_orbit", "luna_new", "luna_quarter", "luna_full",
                  "luna_cycle", "luna_face", "luna_outro",
                  "est_hook", "est_distance", "est_tilt", "est_june", "est_rays", "est_december", "est_orbit",
                  "est_equator", "est_outro",
                  "cielo_hook", "cielo_prism", "cielo_molecules", "cielo_scatter", "cielo_everywhere", "cielo_violet",
                  "cielo_sunset", "cielo_moon", "cielo_outro",
                  "pan_hook", "pan_route", "pan_shortcut", "pan_profile", "pan_enter", "pan_fill", "pan_steps",
                  "pan_water", "pan_outro",
                  # Tanda 2: rayos (rayo-3d.js), arcoíris (cielo-3d.js), eclipses (espacio-3d.js), corazón (corazon-3d.js)
                  "ray_hook", "ray_cloud", "ray_charges", "ray_leader", "ray_strike", "ray_heat", "ray_thunder",
                  "ray_count", "ray_tower", "ray_outro",
                  "arco_hook", "arco_recipe", "arco_drop", "arco_split", "arco_many", "arco_cone", "arco_circle",
                  "arco_double", "arco_yours", "arco_outro",
                  "ecl_hook", "ecl_size", "ecl_same", "ecl_solar", "ecl_path", "ecl_tilt", "ecl_lunar", "ecl_red",
                  "ecl_future", "ecl_outro",
                  "cor_hook", "cor_size", "cor_two", "cor_lungs", "cor_body", "cor_spark", "cor_squeeze", "cor_valves",
                  "cor_liters", "cor_outro",
                  # Tanda 3: mar salado (sal-3d.js), GPS (gps-3d.js), huracanes (huracan-3d.js), colibríes (colibri-3d.js)
                  "sal_hook", "sal_rain", "sal_rocks", "sal_rivers", "sal_evap", "sal_cycle", "sal_vents", "sal_glass",
                  "sal_layer", "sal_outro",
                  "gps_hook", "gps_sats", "gps_clock", "gps_listen", "gps_distance", "gps_spheres", "gps_four",
                  "gps_micro", "gps_relativity", "gps_outro",
                  "hur_hook", "hur_warm", "hur_rise", "hur_pull", "hur_spin", "hur_eye", "hur_cat5", "hur_land",
                  "hur_equator", "hur_outro",
                  "col_hook", "col_beats", "col_eight", "col_lift", "col_hover", "col_back", "col_heart", "col_torpor",
                  "col_ecuador", "col_outro",
                  # Tanda 4: auroras (aurora-3d.js), aviones (avion-3d.js), tsunamis (tsunami-3d.js), agujeros negros (agujero-3d.js)
                  "aur_hook", "aur_wind", "aur_shield", "aur_poles", "aur_collide", "aur_colors", "aur_south", "aur_storm",
                  "aur_jupiter", "aur_outro",
                  "avi_hook", "avi_forces", "avi_wing", "avi_down", "avi_pressure", "avi_myth", "avi_takeoff", "avi_high",
                  "avi_upside", "avi_outro",
                  "tsu_hook", "tsu_quake", "tsu_lift", "tsu_spread", "tsu_speed", "tsu_small", "tsu_grow", "tsu_retreat",
                  "tsu_pacific", "tsu_outro",
                  "bh_hook", "bh_star", "bh_collapse", "bh_horizon", "bh_light", "bh_grid", "bh_spaghetti", "bh_photo",
                  "bh_sun", "bh_outro",
                  # Tanda 5: ojo (ojo-3d.js), gatos (gato-3d.js), panales (abejas-3d.js), origen de la Luna (origen-luna-3d.js)
                  "ojo_hook", "ojo_parts", "ojo_pupil", "ojo_rays", "ojo_cells", "ojo_colors", "ojo_flip", "ojo_blind",
                  "ojo_saccade", "ojo_outro",
                  "gato_hook", "gato_upside", "gato_ear", "gato_front", "gato_back", "gato_tuck", "gato_land",
                  "gato_kitten", "gato_photo", "gato_outro",
                  "abe_hook", "abe_wax", "abe_circles", "abe_shapes", "abe_less", "abe_proof", "abe_double", "abe_uses",
                  "abe_spoon", "abe_outro",
                  "lun_hook", "lun_young", "lun_theia", "lun_impact", "lun_ring", "lun_form", "lun_close", "lun_rocks",
                  "lun_tilt", "lun_outro",
                  # Tanda 6: pulpo (pulpo-3d.js), cuevas (cueva-3d.js), hielo (hielo-3d.js), Mitad del Mundo (mitad-3d.js)
                  "pul_hook", "pul_hearts", "pul_blue", "pul_swim", "pul_brain", "pul_camo", "pul_squeeze", "pul_ink",
                  "pul_taste", "pul_outro",
                  "cue_hook", "cue_rain", "cue_acid", "cue_carve", "cue_drip", "cue_stalactite", "cue_stalagmite",
                  "cue_column", "cue_slow", "cue_giant", "cue_outro",
                  "hie_hook", "hie_compare", "hie_molecule", "hie_liquid", "hie_lattice", "hie_expand", "hie_iceberg",
                  "hie_lake", "hie_bottle", "hie_snow", "hie_outro",
                  "mit_hook", "mit_name", "mit_spin", "mit_bulge", "mit_weight", "mit_day", "mit_shadow", "mit_drain",
                  "mit_monument", "mit_outro",
                  # Tanda 7: huellas (huellas-3d.js), microondas (microondas-3d.js), Sol (sol-3d.js), peces (peces-3d.js)
                  "hue_hook", "hue_womb", "hue_ridges", "hue_patterns", "hue_unique", "hue_twins", "hue_touch",
                  "hue_police", "hue_koala", "hue_outro",
                  "mic_hook", "mic_waves", "mic_water", "mic_friction", "mic_uneven", "mic_door", "mic_metal", "mic_ice",
                  "mic_candy", "mic_outro",
                  "sol_hook", "sol_core", "sol_fusion", "sol_mass", "sol_surface", "sol_light", "sol_age", "sol_giant",
                  "sol_walk", "sol_outro",
                  "pez_hook", "pez_oxygen", "pez_mouth", "pez_gills", "pez_lamellae", "pez_counter", "pez_co2", "pez_air",
                  "pez_shark", "pez_outro",
                  # Tanda 8: árboles (arboles-3d.js), brújula (imanes-3d.js), dientes (dientes-3d.js), dinosaurios (dinos-3d.js)
                  "arb_hook", "arb_question", "arb_pot", "arb_leaf", "arb_photo", "arb_carbon", "arb_water", "arb_rings",
                  "arb_hyperion", "arb_outro",
                  "ima_hook", "ima_magnet", "ima_domains", "ima_poles", "ima_core", "ima_north", "ima_moving",
                  "ima_animals", "ima_flip", "ima_outro",
                  "die_hook", "die_jaw", "die_count", "die_roots", "die_push", "die_enamel", "die_cavity", "die_norepair",
                  "die_shark", "die_outro",
                  "din_hook", "din_asteroid", "din_impact", "din_crater", "din_dust", "din_cold", "din_extinct",
                  "din_mammals", "din_birds", "din_outro",
                  # Tanda 9: internet (internet-3d.js), cohetes (cohetes-3d.js), cebras (cebras-3d.js), diamantes (diamantes-3d.js)
                  "net_hook", "net_packets", "net_routes", "net_rebuild", "net_cable", "net_count", "net_fiber", "net_speed",
                  "net_thin", "net_shark", "net_outro",
                  "coh_hook", "coh_balloon", "coh_newton", "coh_vacuum", "coh_tanks", "coh_mass", "coh_stages",
                  "coh_orbit", "coh_land", "coh_outro",
                  "ceb_hook", "ceb_unique", "ceb_skin", "ceb_ideas", "ceb_flies", "ceb_miss", "ceb_africa", "ceb_family",
                  "ceb_experiment", "ceb_outro",
                  "dia_hook", "dia_carbon", "dia_graphite", "dia_deep", "dia_pressure", "dia_age", "dia_pipe", "dia_hard",
                  "dia_star", "dia_outro",
                  # Video largo: ¿y si la Luna desapareciera? (sin-luna-3d.js)
                  "sl_vanish", "sl_switch", "sl_moon", "sl_fade", "sl_stars", "sl_lions", "sl_coral_sync",
                  "sl_coral_lost", "sl_tide_pull", "sl_tide_spin", "sl_tide_sun", "sl_tide_none", "sl_tide_why", "sl_beach",
                  "sl_small", "sl_mars", "sl_wobble", "sl_hot", "sl_debate", "sl_bary", "sl_shield",
                  "sl_day",
                  # Videos largos: asteroides y estrellas fugaces (largos-3d.js)
                  "ast_binary", "ast_dart", "ast_shrink", "ast_hera", "ast_outro", "ast_deflect", "ast_watch",
                  "ast_belt", "ast_safe", "met_hook", "met_rain", "met_radiant", "met_watch", "met_outro",
                  "met_orbit", "met_burn", "met_grain",
                  # Videos largos de diciembre (diciembre-3d.js)
                  "cub_hook", "cub_gravity", "cub_seas", "cub_air", "cub_edge", "cub_round", "cub_day",
                  "cub_outro", "nav_hook", "nav_speed", "nav_gifts", "nav_outro", "nav_kids", "nav_zones",
                  "nav_radar", "mag_crane", "mag_frog", "mag_train", "mag_mri", "mag_blood",
                  # Tanda de invierno (invierno-3d.js)
                  "copo_hook", "copo_water", "copo_grow", "copo_unique", "copo_outro", "ping_hook", "ping_feathers",
                  "ping_huddle", "ping_feet", "ping_outro", "fue_hook", "fue_shell", "fue_colors", "fue_atoms",
                  "fue_outro", "bio_hook", "bio_firefly", "bio_reaction", "bio_deep", "bio_outro", "reno_hook",
                  "reno_eyes", "reno_uv", "reno_hooves", "reno_outro",
                  # Tanda 13 (curiosas-3d.js): perros, dedos, Venus, medusa, tiburones y bisiestos
                  "olf_hook", "olf_receptors", "olf_area", "olf_messages", "olf_outro", "ded_hook", "ded_vessel",
                  "ded_nerve", "ded_grip", "ded_force", "ded_outro", "ven_hook", "ven_orbit", "ven_reverse",
                  "ven_hot", "ven_outro", "med_hook", "med_size", "med_cycle", "med_polyp", "med_danger",
                  "med_outro", "tib_hook", "tib_timeline", "tib_tree", "tib_greenland", "tib_outro", "bis_hook",
                  "bis_orbit", "bis_sum", "bis_rule", "bis_skip", "bis_outro",
                  # Tanda 14 (cotidianas-3d.js): bostezos, hipo, fresa, tardígrado, flamencos y estrellas de neutrones
                  "bos_hook", "bos_spread", "bos_dogs", "bos_brain", "bos_outro", "hip_hook", "hip_diaphragm",
                  "hip_tadpole", "hip_record", "hip_outro", "fre_hook", "fre_seeds", "fre_flower", "fre_berries",
                  "fre_outro", "tar_hook", "tar_size", "tar_tun", "tar_limits", "tar_space", "tar_outro", "fla_hook",
                  "fla_chick", "fla_food", "fla_pale", "fla_leg", "fla_outro", "neu_hook", "neu_collapse",
                  "neu_city", "neu_box", "neu_spin", "neu_outro",
                  # Cenotes de Yucatán (cenotes-3d.js)
                  "cen_hook", "cen_ring", "cen_dive", "cen_form", "cen_cave", "cen_halo", "cen_maya", "cen_outro",
                  # Mapas de Latinoamérica (mapas-3d.js, contornos de Natural Earth)
                  "map_bra_hook", "map_bra_count", "map_bra_two", "map_bra_size", "map_bra_outro",
                  "map_ecu_hook", "map_ecu_avenue", "map_ecu_chimbo", "map_ecu_active", "map_ecu_outro",
                  "map_chl_hook", "map_chl_fly", "map_chl_europe", "map_chl_width", "map_chl_outro",
                  "map_per_hook", "map_per_river", "map_per_flow", "map_per_share", "map_per_outro",
                  "map_pan_hook", "map_pan_horn", "map_pan_canal", "map_pan_east", "map_pan_outro",
                  # Segunda tanda de mapas (mapas2-3d.js)
                  "map_col_hook", "map_col_seas", "map_col_only", "map_col_ship", "map_col_outro",
                  "map_bol_hook", "map_bol_size", "map_bol_flat", "map_bol_mirror", "map_bol_outro",
                  "map_arg_hook", "map_arg_high", "map_arg_low", "map_arg_both", "map_arg_outro",
                  "map_ven_hook", "map_ven_fall", "map_ven_towers", "map_ven_mist", "map_ven_outro",
                  "map_mex_hook", "map_mex_join", "map_mex_open", "map_mex_move", "map_mex_outro",
                  # La luz de las estrellas, con final emotivo (estrella-luz-3d.js)
                  "luz_hook", "luz_travel", "luz_off", "luz_shine", "luz_grand", "luz_hug", "luz_outro"]
# Caricatura: personajes originales del proyecto que actúan sobre un escenario (templates/runtime/cartoon.js).
Setting = Literal["house", "street", "train", "great_hall", "sky", "corridor", "forest", "chessboard", "castle_night",
                  "mirror_room"]
Character = Literal["hero", "friend_boy", "friend_girl", "giant", "aunt", "uncle", "professor", "turban", "elder",
                    "villain", "dog3", "owl"]
Action = Literal["idle", "talk", "walk_in", "run", "sleepy", "shocked", "jump_joy", "wave", "point", "cast_spell",
                 "hold_up", "read", "fly", "sneak", "cower", "fall", "float", "angry", "crumble"]
FxType = Literal["pow", "bubble", "thought", "confetti", "sparkles", "hearts", "dust", "zzz", "flash", "spell"]
Prop = Literal["wand", "book", "letter", "stone"]
Look = Literal["v1", "v2", "v3"]  # v2: luz de cine, reflejos, cámara y cortes; v3: v2 marcada (templates/runtime/cine-3d.js)
World = Literal["galeria", "altura", "desierto", "atardecer", "noir"]
Transition = Literal["fade", "slide", "zoom", "wipe", "cut"]
SfxName = Literal["none", "whoosh", "impact", "riser", "pop", "ding", "bubbles"]
Illustration = Literal["shark", "ancient_shark", "tree", "dinosaur", "human", "wizard", "trio", "hooded", "castle", "owl",
                       "letter", "wand", "lightning", "wizard_hat", "magic_stone", "broom", "three_headed_dog",
                       "train", "chess_knight", "mirror", "balloon", "balloons_person", "balloons_car",
                       "balloons_elephant", "balloons_whale", "water_glass", "water_person", "water_bathtub",
                       "water_pool", "water_earth"]
PresenterAction = Literal["none", "float_away"]
Icon = Literal[
    "brain", "heart", "atom", "globe", "clock", "star", "bolt", "eye", "question",
    "chart", "coin", "rocket", "planet", "book", "map", "drop", "fire", "wave",
    "dna", "landmark", "key", "lightbulb", "skull", "crown",
]
Confidence = Literal["alta", "media", "baja"]

CATEGORIES: tuple[str, ...] = Category.__args__  # type: ignore[attr-defined]
STYLES: tuple[str, ...] = Style.__args__  # type: ignore[attr-defined]
ICONS: tuple[str, ...] = Icon.__args__  # type: ignore[attr-defined]


class ChartPoint(BaseModel):
    label: str = Field(max_length=24)
    value: float
    illustration: Illustration | None = None


class CastMember(BaseModel):
    character: Character
    action: Action = "idle"
    x: float = Field(default=0.5, ge=0, le=1, description="Posición horizontal (0 = izquierda, 1 = derecha)")
    facing: Literal[1, -1] = 1
    at: float = Field(default=0, ge=0, le=20, description="Segundos desde el inicio de la escena en que empieza")
    prop: Prop | None = None


class Fx(BaseModel):
    type: FxType
    text: str = Field(default="", max_length=14)
    at: float = Field(default=0, ge=0, le=20)
    x: float = Field(default=0.5, ge=0, le=1)
    y: float | None = Field(default=None, ge=0, le=1, description="0 = arriba de la zona segura, 1 = abajo")
    x2: float | None = Field(default=None, ge=0, le=1, description="Destino del hechizo (spell)")
    dur: float | None = Field(default=None, gt=0, le=10)


class Scene(BaseModel):
    id: str = Field(description="Identificador corto y único, p. ej. s1, s2")
    role: SceneRole
    type: SceneType
    narration: str = Field(description="Texto exacto que dirá el narrador en esta escena")
    on_screen_text: str = Field(max_length=90, description="Texto breve que aparece en pantalla")
    highlight_words: list[str] = Field(default_factory=list, description="Palabras del texto en pantalla a resaltar")
    icon: Icon = "lightbulb"
    big_number: str | None = Field(default=None, max_length=16, description="Cifra destacada para big_number")
    number_caption: str | None = Field(default=None, max_length=60)
    items: list[str] = Field(default_factory=list, description="Elementos para list (2-4) o comparison (exactamente 2)")
    chart: list[ChartPoint] = Field(default_factory=list,
                                    description="2-5 puntos para chart; para timeline, millones de años atrás")
    illustration: Illustration | None = Field(default=None, description="Ilustración animada para illustration")
    model3d: Model3D | None = Field(default=None, description="Escena 3D para scene3d")
    world: World | None = Field(default=None, description="Solo con look v2 o v3: cielo, luz y suelo de la escena 3D")
    setting: Setting | None = Field(default=None, description="Escenario de la caricatura")
    cast: list[CastMember] = Field(default_factory=list, description="1-5 personajes de la caricatura")
    fx: list[Fx] = Field(default_factory=list, description="Efectos de cómic (máx. 6)")
    sfx: SfxName = "none"
    transition: Transition = "fade"
    chapter: str | None = Field(default=None, max_length=40, description="Título del capítulo que empieza en esta escena (videos largos)")
    presenter_action: PresenterAction = Field(default="none", description="float_away: el presentador se va volando con un globo")

    @field_validator("narration")
    @classmethod
    def _narration_not_empty(cls, v: str) -> str:
        v = " ".join(v.split())
        if len(v) < 3:
            raise ValueError("la narración de la escena está vacía")
        return v

    @model_validator(mode="after")
    def _type_requirements(self) -> "Scene":
        if self.type == "big_number" and not self.big_number:
            raise ValueError(f"escena {self.id}: big_number requiere el campo big_number")
        if self.type == "list" and not (2 <= len(self.items) <= 4):
            raise ValueError(f"escena {self.id}: list requiere entre 2 y 4 items")
        if self.type == "comparison" and len(self.items) != 2:
            raise ValueError(f"escena {self.id}: comparison requiere exactamente 2 items")
        if self.type in ("chart", "timeline") and not (2 <= len(self.chart) <= 5):
            raise ValueError(f"escena {self.id}: {self.type} requiere entre 2 y 5 puntos")
        if self.type == "timeline" and any(p.value < 0 for p in self.chart):
            raise ValueError(f"escena {self.id}: timeline usa millones de años atrás (valores ≥ 0)")
        if self.type == "illustration" and not self.illustration:
            raise ValueError(f"escena {self.id}: illustration requiere el campo illustration")
        if self.type == "scene3d" and not self.model3d:
            raise ValueError(f"escena {self.id}: scene3d requiere el campo model3d")
        if self.type == "cartoon" and (not self.setting or not 1 <= len(self.cast) <= 5 or len(self.fx) > 6):
            raise ValueError(f"escena {self.id}: cartoon requiere setting, entre 1 y 5 personajes y como máximo 6 efectos")
        self.items = [i[:48] for i in self.items]
        return self


class Thumbnail(BaseModel):
    """Portada: un fotograma de una escena con un título grande encima."""
    scene_id: str
    at: float = Field(default=0.5, ge=0, le=1, description="Momento de la escena (0 = inicio, 1 = final)")
    text: str = Field(max_length=48)
    highlight: list[str] = Field(default_factory=list)


class Source(BaseModel):
    title: str
    url: str
    publisher: str = ""


class Claim(BaseModel):
    statement: str = Field(description="Afirmación factual importante del guion")
    scene_id: str
    source_urls: list[str] = Field(default_factory=list)
    confidence: Confidence = "media"
    # Lo asigna el validador de fuentes, nunca la IA.
    status: Literal["verified", "needs_review"] = "needs_review"
    review_note: str = ""


class VideoContent(BaseModel):
    topic: str
    category: Category
    title: str = Field(max_length=100)
    hook: str = Field(description="Frase gancho (0-3 s); debe coincidir con la narración de la primera escena")
    scenes: list[Scene]
    description: str = Field(max_length=2200)
    hashtags: list[str]
    sources: list[Source] = Field(default_factory=list)
    claims: list[Claim] = Field(default_factory=list)
    thumbnail: Thumbnail | None = None
    format: Literal["short", "long"] = Field(default="short", description="short: vertical; long: horizontal de varios minutos")
    look: Look = Field(default="v1", description="Aspecto de las escenas 3D: v1 (clásico), v2 (cine) o v3 (cine marcado)")
    language: Literal["es", "en"] = Field(default="es", description="Idioma de la narración y los textos")
    presenter: str | None = Field(default=None, pattern=r"^[a-z0-9_-]{1,40}$",
                                  description="Presentador fijo arriba: templates/presenters/<nombre>.png")

    @field_validator("hashtags")
    @classmethod
    def _normalize_hashtags(cls, v: list[str]) -> list[str]:
        out: list[str] = []
        for tag in v:
            tag = "#" + "".join(ch for ch in tag.lstrip("#") if ch.isalnum() or ch == "_")
            if len(tag) > 1 and tag.lower() not in {t.lower() for t in out}:
                out.append(tag)
        return out[:12]

    @model_validator(mode="after")
    def _structure(self) -> "VideoContent":
        limit = 60 if self.format == "long" else 24
        if not (3 <= len(self.scenes) <= limit):
            raise ValueError(f"el video debe tener entre 3 y {limit} escenas")
        ids = [s.id for s in self.scenes]
        if len(set(ids)) != len(ids):
            raise ValueError("los ids de escena deben ser únicos")
        if self.scenes[0].role != "hook":
            raise ValueError("la primera escena debe tener rol hook")
        if self.scenes[-1].role != "closing":
            raise ValueError("la última escena debe tener rol closing")
        if not any(s.role == "surprise" for s in self.scenes):
            raise ValueError("debe existir al menos una escena con rol surprise (dato sorprendente)")
        if self.thumbnail and self.thumbnail.scene_id not in ids:
            raise ValueError("la portada apunta a una escena inexistente")
        for claim in self.claims:
            if claim.scene_id not in ids:
                raise ValueError(f"la afirmación '{claim.statement[:40]}' apunta a una escena inexistente")
        return self

    @property
    def word_count(self) -> int:
        return sum(len(s.narration.split()) for s in self.scenes)

    @property
    def needs_review(self) -> bool:
        return any(c.status != "verified" for c in self.claims) or not self.claims


# ---------------------------------------------------------------- Línea de tiempo


class Word(BaseModel):
    text: str
    start: float
    end: float


class Cue(BaseModel):
    start: float
    end: float
    text: str
    words: list[Word]


class SfxEvent(BaseModel):
    name: SfxName
    at: float


class TimelineScene(BaseModel):
    id: str
    index: int
    start: float
    end: float
    narration_start: float
    narration_end: float
    scene: Scene


class Timeline(BaseModel):
    width: int
    height: int
    fps: int
    duration: float
    style: Style
    category: Category | None = None
    title: str
    scenes: list[TimelineScene]
    cues: list[Cue]
    sfx: list[SfxEvent]
    narration_file: str
    voice_attribution: str | None = None
    presenter: str | None = None
    language: str = "es"
    look: Look = "v1"

    @property
    def frame_count(self) -> int:
        return max(1, round(self.duration * self.fps))
