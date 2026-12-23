// Only the parts of each library this site uses. Versions and licenses: LICENSES.txt
import {createTimeline,stagger,splitText} from 'animejs';
import {animate,scroll,inView,hover} from 'motion';
import {Anchor} from 'two.js/src/anchor.js';
import {Path} from 'two.js/src/path.js';
import {Group} from 'two.js/src/group.js';
import {Stop} from 'two.js/src/effects/stop.js';
import {LinearGradient} from 'two.js/src/effects/linear-gradient.js';
import {Renderer} from 'two.js/src/renderers/canvas.js';
import Ola from './ola.js';
// Two.js without the parts for shapes, text and SVG: same calls, canvas only
class Two{
  static Types={canvas:'CanvasRenderer'};static Anchor=Anchor;static Path=Path;static LinearGradient=LinearGradient;static Stop=Stop;
  constructor({width,height,ratio}){this.width=width;this.height=height;this.ratio=ratio;this.renderer=new Renderer({});this.scene=this.renderer.scene;this.renderer.setSize(width,height,ratio)}
  appendTo(el){el.appendChild(this.renderer.domElement);return this}
  makeGroup(){const g=new Group();this.scene.add(g);return g}
  update(){this.renderer.render();return this}
}
Object.assign(window,{Ola,anime:{createTimeline,stagger,splitText},Motion:{animate,scroll,inView,hover},Two});
