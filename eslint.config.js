import js from '@eslint/js';
import g from 'globals';
export default [js.configs.recommended,{languageOptions:{globals:g.node},rules:{eqeqeq:'error','no-var':'error'}}];
