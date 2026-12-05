import { Composition, Folder, Still } from "remotion";
import { Ad } from "./ad/Ad";
import { Ad4 } from "./ad4/Ad4";
import { TOTAL as TOTAL4 } from "./ad4/cues";
import { Ad5 } from "./ad5/Ad5";
import { TOTAL as TOTAL5 } from "./ad5/cues";
import { TOTAL } from "./ad/cues";
import { AdImage, Logo } from "./photos/AdImage";
import { ASSET_SIZES, BANNER_SIZES, THEMES } from "./photos/sizes";
import { PanClip } from "./tools/PanClip";
import { AdNeon, NEON_TOTAL } from "./motion/AdNeon";
import { AdSunny, SUNNY_TOTAL } from "./motion/AdSunny";
import { AdVibes, VIBES_TOTAL } from "./motion6/AdVibes";
import { AdMove, MOVE_TOTAL } from "./v7/AdMove";
import { Showcase } from "./photos/Showcase";
import { Pastel } from "./photos/Pastel";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Folder name="Videos">
        <Composition id="AdVertical" component={Ad} durationInFrames={TOTAL} fps={30} width={1080} height={1920} />
        <Composition id="AdLandscape" component={Ad} durationInFrames={TOTAL} fps={30} width={1920} height={1080} />
        <Composition id="AdSquare" component={Ad} durationInFrames={TOTAL} fps={30} width={1080} height={1080} />
      </Folder>
      <Folder name="Videos-v4">
        <Composition id="Ad4Vertical" component={Ad4} durationInFrames={TOTAL4} fps={30} width={1080} height={1920} />
        <Composition id="Ad4Landscape" component={Ad4} durationInFrames={TOTAL4} fps={30} width={1920} height={1080} />
        <Composition id="Ad4Square" component={Ad4} durationInFrames={TOTAL4} fps={30} width={1080} height={1080} />
      </Folder>
      <Folder name="Videos-v5">
        <Composition id="Ad5Vertical" component={Ad5} durationInFrames={TOTAL5} fps={30} width={1080} height={1920} />
        <Composition id="Ad5Landscape" component={Ad5} durationInFrames={TOTAL5} fps={30} width={1920} height={1080} />
        <Composition id="Ad5Square" component={Ad5} durationInFrames={TOTAL5} fps={30} width={1080} height={1080} />
      </Folder>
      <Folder name="Videos-v7">
        <Composition id="MoveVertical" component={AdMove} durationInFrames={MOVE_TOTAL} fps={30} width={1080} height={1920} defaultProps={{ voice: true }} />
        <Composition id="MoveLandscape" component={AdMove} durationInFrames={MOVE_TOTAL} fps={30} width={1920} height={1080} defaultProps={{ voice: true }} />
        <Composition id="MoveSquare" component={AdMove} durationInFrames={MOVE_TOTAL} fps={30} width={1080} height={1080} defaultProps={{ voice: true }} />
      </Folder>
      <Folder name="Motion-templates">
        <Composition id="MotionNeon" component={AdNeon} durationInFrames={NEON_TOTAL} fps={30} width={1080} height={1920} />
        <Composition id="MotionSunny" component={AdSunny} durationInFrames={SUNNY_TOTAL} fps={30} width={1080} height={1920} />
        <Composition id="MotionVibes" component={AdVibes} durationInFrames={VIBES_TOTAL} fps={30} width={1080} height={1920} />
      </Folder>
      <Folder name="Image-assets">
        {THEMES.flatMap((theme) =>
          ASSET_SIZES.flatMap((s) =>
            [true, false].map((withText) => (
              <Still
                key={`${theme}-${s.name}-${withText}`}
                id={`asset-${theme}-${s.name.replace(/\./g, "-")}-${withText ? "text" : "clean"}`}
                component={AdImage}
                width={s.w}
                height={s.h}
                defaultProps={{ theme, withText, w: s.w, h: s.h }}
              />
            )),
          ),
        )}
      </Folder>
      <Folder name="Image-assets-v4">
        {(["move", "mix"] as const).flatMap((theme) =>
          ASSET_SIZES.flatMap((s) =>
            [true, false].map((withText) => (
              <Still
                key={`${theme}-${s.name}-${withText}`}
                id={`asset-${theme}-${s.name.replace(/\./g, "-")}-${withText ? "text" : "clean"}`}
                component={Showcase}
                width={s.w}
                height={s.h}
                defaultProps={{ theme, withText, w: s.w, h: s.h }}
              />
            )),
          ),
        )}
      </Folder>
      <Folder name="Image-assets-v5">
        {(["scrapbook", "roll", "moments"] as const).flatMap((design) =>
          ASSET_SIZES.flatMap((s) =>
            [true, false].map((withText) => (
              <Still
                key={`${design}-${s.name}-${withText}`}
                id={`asset-${design}-${s.name.replace(/\./g, "-")}-${withText ? "text" : "clean"}`}
                component={Pastel}
                width={s.w}
                height={s.h}
                defaultProps={{ design, withText, w: s.w, h: s.h }}
              />
            )),
          ),
        )}
      </Folder>
      <Folder name="Display-banners">
        {THEMES.flatMap((theme) =>
          BANNER_SIZES.map(([w, h]) => (
            <Still key={`${theme}-${w}x${h}`} id={`banner-${theme}-${w}x${h}`} component={AdImage} width={w} height={h} defaultProps={{ theme, withText: true, w, h }} />
          )),
        )}
      </Folder>
      <Folder name="Tools">
        {/* input clips for recapturing the app screens (scripts/capture-app-screens.sh) */}
        <Composition id="PanClip" component={PanClip} durationInFrames={180} fps={30} width={1080} height={1920} defaultProps={{ photo: "golden-wave" }} />
      </Folder>
      <Folder name="Logos">
        <Still id="logo-square-1x1" component={Logo} width={1200} height={1200} defaultProps={{ w: 1200, h: 1200 }} />
        <Still id="logo-landscape-4x1" component={Logo} width={1200} height={300} defaultProps={{ w: 1200, h: 300 }} />
      </Folder>
    </>
  );
};
