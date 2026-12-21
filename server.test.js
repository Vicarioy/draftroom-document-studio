import test from 'node:test';import assert from 'node:assert/strict';import { markdownToHtml } from '../server.js';
test('converts supported markdown headings and list items into editable HTML',()=>{const html=markdownToHtml('# Project notes\n## Next step\n- Ship a focused slice');assert.match(html,/h1>Project notes/);assert.match(html,/h2>Next step/);assert.match(html,/li>Ship a focused slice/)});
test('escapes raw HTML during markdown import',()=>{assert.equal(markdownToHtml('<script>alert(1)</script>'),'<p>&lt;script&gt;alert(1)&lt;/script&gt;</p>')});
