/**
 * cursivePath.js
 * 动态欢迎词手写路径生成器（PacificoSLO 单线手写字体 + 智能 C1 连笔游丝引擎）：
 *   - 内置成熟开源手写字体 Pacifico（akzhy/Vara PacificoSLO 94 个 ASCII 字符三次贝塞尔单线轨迹）
 *   - 开源归属：Pacifico typeface (SIL Open Font License 1.1); Vara PacificoSLO single-line paths (MIT License)
 *   - 支持完整 26 个大小写英文字母 (A-Z, a-z)、数字 (0-9) 与常见标点，以及中英文混排兼容
 *   - 内置光学字距排版、'o' 尾笔出锋优化、智能 C1 切线连续连笔桥接（不穿圆腹）与曲率动力学笔压
 */
(function (global) {
  'use strict';

  var ns = (global.AntigravitySplash = global.AntigravitySplash || {});

  // 精简版 PacificoSLO 单线字体表（94 个 ASCII 可打印字符：33..126）
  // 结构: char -> { w: 字体标称宽, p: [[mx, my, svgPathD], ...] }
  var PACIFICO_FONT = {"0":{"w":9.26,"p":[[0,12.77,"m 0,0 c 6.74,0.52,4.3,12.67,-1.17,12.35,-5.78,-0.34,-5.22,-12.84,1.17,-12.35 z"]]},"1":{"w":5.14,"p":[[0,11.6,"m 0,0 c 1.79,-0.65,3.48,-1.38,5.14,-2.15,-0.64,4.37,-1.28,8.74,-1.92,13.24"]]},"2":{"w":9.54,"p":[[0,8.28,"m 0,0 c -1.98,-3.23,5.03,-9.18,7.76,-2.9,1.49,3.41,-8.96,10.36,-8.75,10.57 l 9.54,-0.09"]]},"3":{"w":9.54,"p":[[0,9.78,"m 0,0 c -1.24,-5.27,8.55,-5.08,8.42,-1.73,-0.11,2.83,-3.8,4.28,-5.93,4.2,2.1,0.08,6.24,0.02,5.75,3.7,-0.69,5.2,-9.73,3.71,-9.35,-1.22"]]},"4":{"w":11.85,"p":[[0,14.72,"m 0,0 c 0.12,0.01,-7.66,10.56,-4.96,10.58,4.4,0.04,11.28,0.03,11.28,0.03"],[3.64,11.48,"m 0,0 c -0.9,3.93,-1.24,7.76,-1.72,11.61"]]},"5":{"w":9.92,"p":[[0,13.1,"m 0,0 c -3.3,-0.18,-5.88,-0.2,-9.23,-0.17,0.82,0.08,0.34,0.02,1.24,0.08,0,0,-2.38,5.34,-0.68,5.04,6.9,-1.21,11.09,7.61,1.85,7.26,-2.88,-0.11,-3.06,-2.6,-3.11,-3.62"]]},"6":{"w":9.32,"p":[[0,11.18,"m 0,0 c -0.02,0.01,-0.75,-2,-2.05,-2.42,-5.69,-1.87,-7.83,5.42,-7.15,9.27,0.84,4.69,7.54,4.21,8,0.46,0.84,-6.84,-7.37,-5,-8.04,-1.72"]]},"7":{"w":10.66,"p":[[0,13.46,"m 0,0 c 3.6,0.74,11.68,-0.65,10.55,0.4,-3.15,2.92,-7.4,7.96,-7.08,12.7"]]},"8":{"w":8.87,"p":[[0,7.58,"m 0,0 c 0,0,4.96,-2.64,4.12,-4.65,-0.96,-2.31,-6.32,-2.13,-7.51,0.07,-2.07,3.85,8.74,5.61,7.55,9.4,-1.03,3.28,-7.38,3.09,-8.68,-0.05,-0.9,-2.17,4.51,-4.77,4.51,-4.77 z"]]},"9":{"w":9.21,"p":[[0,9.19,"m 0,0 c -0.55,1.72,-6.93,4.66,-8.27,-0.1,-0.67,-2.39,2.29,-5.26,4.76,-4.96,5.19,0.63,4.46,9.68,1.39,12.44,-3.59,3.22,-7.08,-1.08,-6.78,-2.28"]]},"!":{"w":6.28,"p":[[0,6.6,"m 0,0 c 1.68,-5.45,5.88,-14.09,3.79,-14.27,-1.91,-0.16,-2.8,9.62,-3.79,14.27 z"],[-0.61,3.88,"m 0,0 c 1.61,0.06,1.29,2.36,-0.17,2.36,-1.7,0.01,-1.38,-2.42,0.17,-2.36 z"]]},"\"":{"w":6.81,"p":[[0,13.43,"m 0,0 c 0.87,-2.49,2.62,-7.18,1.54,-7.25,-1.12,-0.07,-1.04,4.37,-1.54,7.25 z"],[4.93,13.43,"m 0,0 c 0.87,-2.49,2.62,-7.18,1.54,-7.25,-1.12,-0.07,-1.04,4.37,-1.54,7.25 z"]]},"#":{"w":16.07,"p":[[0,13.99,"m 0,0 c -1.3,4.46,-2.59,8.92,-3.97,13.46"],[6.09,13.99,"m 0,0 c -1.3,4.46,-2.59,8.92,-3.97,13.46"],[-5.75,10.12,"m 0,0 c 5.16,-0.08,10.12,-0.15,15.02,-0.23"],[-6.81,4.3,"m 0,0 c 5.16,-0.08,10.12,-0.15,15.02,-0.23"]]},"$":{"w":9.01,"p":[[0,17.89,"m 0,0 c -0.96,7.06,-1.83,14.11,-2.61,21.17"],[3.21,10.65,"m 0,0 c 0,0,-0.13,-1.75,-1.46,-2.68,-3.63,-2.54,-7.15,0.81,-6.81,2.88,0.53,3.28,8.41,3.55,7.81,6.85,-0.48,2.6,-5.03,3.3,-7.31,1.96,-0.86,-0.5,-1.31,-2.79,-1.22,-2.82"]]},"%":{"w":19.35,"p":[[0,17.82,"m 0,0 c -5.86,-1.89,-6.6,8,-2.6,8.04,5.4,0.07,3.28,-10.07,2.35,-7.78,-3.65,8.94,9.71,0.27,9.44,-0.59,-3.3,5.8,-6.6,11.6,-10.03,17.45"],[11.18,9.03,"m 0,0 c -5.12,-0.14,-5.46,7.99,-0.61,8,4.67,0.01,4.92,-7.88,0.61,-8 z"]]},"&":{"w":16.35,"p":[[0,9.17,"m 0,0 c 0,0,-9.58,12.2,-14.93,7.76,-4.14,-3.44,1.85,-8.12,4.15,-10.13,2.77,-2.43,7.15,-6.68,2.68,-9.61,-2.88,-1.88,-9.37,2.54,-2.46,10.58,3.18,3.7,8.78,11.59,8.78,11.59"]]},"'":{"w":1.88,"p":[[0,13.82,"m 0,0 c 0.87,-2.49,2.62,-7.18,1.54,-7.25,-1.12,-0.07,-1.04,4.37,-1.54,7.25 z"]]},"(":{"w":13.56,"p":[[0,21.03,"m 0,0 c -9.36,-7.89,-19,20.74,-9.92,22.75,3.04,0.67,6.27,-2.85,6.27,-2.85"]]},")":{"w":13.96,"p":[[0,20.16,"m 0,0 c 16.24,-11.56,8.93,22.02,0.28,22.45,-3.46,0.17,-4.58,-2.25,-4.58,-2.25"]]},"*":{"w":9.33,"p":[[0,23.22,"m 0,0 c -0.52,3.8,-1.01,6.61,-1.59,9.92"],[-4.27,21.23,"m 0,0 c 2.36,2.28,4.21,3.9,7.18,6.32"],[3.97,19.94,"m 0,0 c -2.88,1.3,-5.64,2.21,-9.33,3.6"]]},"+":{"w":13.13,"p":[[0,14.32,"m 0,0 c -0.67,5.07,-1.1,9.19,-1.59,13.84"],[5.7,7.25,"m 0,0 c -3.62,0.11,-9.17,-0.04,-13.13,0.22"]]},",":{"w":2.98,"p":[[0,-3.21,"m 0,0 c 1.11,-2.24,4.74,-7.03,1.95,-7.18,-2.04,-0.11,-0.4,4.86,-1.95,7.18 z"]]},"-":{"w":7.18,"p":[[0,7.54,"m 0,0 c 2.58,-0.04,4.74,-0.13,7.18,-0.26"]]},".":{"w":3.62,"p":[[0,3.94,"m 0,0 c -2.58,-0.04,-2.32,3.44,-0.27,3.53,2.97,0.13,2.32,-3.4,0.27,-3.53,-1.26,-0.08,-2.98,3.31,-0.09,3.26,2.04,-0.04,2.31,-2.74,0.06,-2.79,-0.49,-0.01,-1.03,0.51,-1.03,0.51"]]},"/":{"w":11.87,"p":[[0,22.99,"m 0,0 c -3.89,7.49,-7.81,14.96,-11.87,22.19"]]},":":{"w":3.18,"p":[[0,10.74,"m 0,0 c 1.61,0.06,1.29,2.36,-0.17,2.36,-1.7,0.01,-1.38,-2.42,0.17,-2.36 z"],[-0.79,3.36,"m 0,0 c 1.61,0.06,1.29,2.36,-0.17,2.36,-1.7,0.01,-1.38,-2.42,0.17,-2.36 z"]]},";":{"w":3.94,"p":[[0,10.44,"m 0,0 c 1.61,0.06,1.29,2.36,-0.17,2.36,-1.7,0.01,-1.38,-2.42,0.17,-2.36 z"],[-2.87,-3.26,"m 0,0 c 1.11,-2.24,4.74,-7.03,1.95,-7.18,-2.04,-0.11,-0.4,4.86,-1.95,7.18 z"]]},"<":{"w":12.37,"p":[[0,11.94,"m 0,0 c -4.24,1.32,-8.38,2.81,-12.37,4.56,3.7,1.79,7.46,3.51,11.48,4.93"]]},"=":{"w":13.84,"p":[[0,10.12,"m 0,0 c 4.49,-0.19,8.88,-0.16,13.2,0"],[-0.64,4.13,"m 0,0 c 5.3,-0.19,9.28,-0.16,13.2,0"]]},">":{"w":12.77,"p":[[0,11.94,"m 0,0 c 3.83,1.45,7.65,2.94,11.48,4.56,-4.26,1.71,-8.51,3.41,-12.77,5.03"]]},"?":{"w":8.67,"p":[[0,15.67,"m 0,0 c -2.39,-4.04,5.32,-6.78,7.25,-3.13,2.02,3.81,-6.82,9.97,-6.45,12.35"],[0.19,3.34,"m 0,0 c 1.61,0.06,1.29,2.36,-0.17,2.36,-1.7,0.01,-1.38,-2.42,0.17,-2.36 z"]]},"@":{"w":21.51,"p":[[0,10.64,"m 0,0 c -4.69,-1.64,-9.89,8.32,-4.16,9.73,3.41,0.84,5.31,-9.24,5.31,-9.24,0,0,-1.61,7.9,1.24,8.84,4.89,1.62,11.59,-16.61,-3.51,-16,-18.98,0.78,-15.38,31.83,7.67,21.14"]]},"A":{"w":20.41,"p":[[0,19.55,"m 0,0 c -9.81,-5.5,-23.77,12.65,-14.31,18.01,6.91,3.91,11.32,-14.92,11.32,-14.92,0,0,-4.32,12.95,0.19,15.43,2.13,1.18,5.75,-3.98,5.75,-3.98"]]},"B":{"w":19.22,"p":[[0,15.49,"m 0,0 c -1.81,5.67,-2.4,11.13,-2.85,16.56"],[-6.13,16.98,"m 0,0 c -0.14,-1.74,17.15,-8.28,19.18,0.56,0.8,3.46,-8.79,6.03,-8.79,6.03,0.24,-0.4,7.59,1.23,6.22,5.24,-1.48,4.34,-13.19,3.88,-13.19,3.88"]]},"C":{"w":17.27,"p":[[0,13.99,"m 0,0 c 0,0,2.75,-6.2,-3.09,-6.45,-8.97,-0.4,-12.02,11.02,-8.75,16.46,4.2,6.99,16,0.23,16,0.23"]]},"D":{"w":16.89,"p":[[0,15.53,"m 0,0 c -1.3,4.86,-1.92,9.73,-2.48,14.59,1.98,0.8,14.31,-1.81,14.55,-10.43,0.39,-14.54,-16.88,-6.17,-16.88,-6.17"]]},"E":{"w":17.06,"p":[[0,14.32,"m 0,0 c 1.98,-2.2,-0.74,-7.26,-5.61,-6.03,-5.36,1.35,-8.95,8.67,0.75,9.31,-2.5,-0.32,-10.96,1.46,-7.95,7.2,3.19,6.08,16.62,1.07,16.42,0.47"]]},"F":{"w":22.69,"p":[[0,12.96,"m 0,0 c 0,0,-2.04,-3.35,-0.03,-4.8,5.11,-3.68,18.95,-1.92,18.95,-1.92"],[7.57,19.98,"m 0,0 c 0,0,0.86,18.74,-6.55,18.82,-2.99,0.03,-4.8,-3.04,-4.8,-3.04"],[2.38,10.02,"m 0,0 c 3.97,-0.22,7.94,-0.23,11.91,-0.1"]]},"G":{"w":18.42,"p":[[0,13.86,"m 0,0 c 0.38,0,2.64,-3.88,-0.07,-5.36,-9.21,-5.02,-14.69,8.22,-10.75,15.18,2.17,3.83,11.61,1.03,11.61,0.79,0.14,-1.62,0.32,-3.14,0.46,-4.76,-1.5,0.2,-3.26,0.29,-4.76,-0.03,1.73,0.37,3.19,0.05,4.76,0.03,0,0,-0.59,19.83,-6.42,18.42,-6.27,-1.51,6.61,-12.66,11.48,-15.02"]]},"H":{"w":24.51,"p":[[0,15.81,"m 0,0 c 0,0,3.99,-5.37,6.59,-4.58,3.93,1.19,-1.64,20.07,-1.64,20.07"],[2.71,9.31,"m 0,0 c 0,0,12.69,0.81,17.26,-2.81,2.5,-1.97,5.12,-9.1,1.87,-9.45,-8.27,-0.88,-6.22,20.14,-2.9,20.77,2.74,0.52,4.65,-2.19,5.57,-3.98"]]},"I":{"w":14.12,"p":[[0,19.61,"m 0,0 c 3.77,-0.16,7.38,-0.17,10.98,-0.17"],[-3.14,0.93,"m 0,0 c 3.78,0.08,7.56,0.02,11.34,-0.17"],[5.26,19.74,"m 0,0 c -1.01,6.32,-1.96,12.59,-2.88,18.82"]]},"J":{"w":13.78,"p":[[0,12.57,"m 0,0 c 0,0,-2.18,-3.28,0.93,-5.89,3.1,-2.6,12.1,-0.99,12.1,-0.99,0,0,-3.54,24.76,-9.59,20.64,-6.84,-4.66,4.32,-12.11,7.74,-11.44"]]},"K":{"w":24.67,"p":[[0,13.03,"m 0,0 c 0,0,-2.33,-3.56,0.13,-6.02,2.19,-2.19,7.74,-0.99,7.74,-0.99,0,0,1.15,18.74,-5.56,19.18,-3.43,0.23,-4.83,-3.84,-4.83,-3.84"],[19.05,20.37,"m 0,0 c -3.91,4.1,-3.52,11.24,-14.95,10.45,14.45,-0.49,8.48,15.58,18.06,5.42"]]},"L":{"w":18.09,"p":[[0,13.61,"m 0,0 c 0,0,0.71,-5.19,-1.17,-5.85,-12.91,-4.55,-10.11,22.34,-13.28,17.96,-4.24,-5.85,15.43,6.71,17.49,-3.13"]]},"M":{"w":33.02,"p":[[0,15.77,"m 0,0 c 0,0,4.74,-6.34,6.31,-4.63,2.75,3,-0.8,15.49,-1.17,19.88,0,0,2.57,-21.32,9.73,-19.74,6.16,1.36,0.36,19.22,0.84,19.22,0.12,-0.08,2.75,-20.23,10.01,-19.22,5.14,0.71,-5.58,29.19,7.3,15.95"]]},"N":{"w":24.51,"p":[[0,15.95,"m 0,0 c 0,0,4.72,-6.46,6.74,-4.63,3.69,3.36,-2.57,20.11,-1.54,20.11,-0.18,0,3.05,-21.28,10.9,-19.88,6.34,1.13,-3.3,16.31,2.48,19.18,2.05,1.01,5.94,-3.41,5.94,-3.41"]]},"O":{"w":15.05,"p":[[0,19.74,"m 0,0 c 10.75,0.04,5.9,19.69,-3.13,19.08,-8.81,-0.6,-7.36,-19.12,3.13,-19.08 z"]]},"P":{"w":17.08,"p":[[0,15.67,"m 0,0 c 0,0,-1.1,21.49,-5,17.12,-9.53,-10.67,1.14,-23.68,9.03,-21.52,10.53,2.89,-0.64,14.83,-8.42,11.65"]]},"Q":{"w":18.49,"p":[[0,1.41,"m 0,0 c 7.25,0,13.45,-19.05,1.82,-18.94,-10.4,0.09,-13,18.65,-1.82,18.94,3.73,1.61,3.83,15.01,11.23,4.77"]]},"R":{"w":22.34,"p":[[0,15.63,"m 0,0 c 0,0,-1.04,16.67,-5.1,14.45,-7.37,-4.03,0.5,-21.56,9.03,-19.36,10.44,2.68,1.42,12.6,-7.62,11.37,9.57,-1.06,8.94,8.04,13.24,8.37,2.11,0.17,4.77,-4.21,4.77,-4.21"]]},"S":{"w":13.66,"p":[[0,13.94,"m 0,0 c 0,0,0.78,-3.2,-0.23,-4.58,-3.54,-4.81,-11.24,-1.83,-11.13,2.71,0.11,4.7,12.23,6.98,10.8,11.46,-1.28,4.01,-9.59,4.87,-11.88,1.45,-0.76,-1.13,-0.94,-3.84,-0.94,-3.84"]]},"T":{"w":20.21,"p":[[0,13.24,"m 0,0 c -0.14,0.08,-2.13,-3.63,-0.19,-4.91,5.32,-3.52,19.36,-1.59,19.36,-1.59"],[9.54,20.26,"m 0,0 c -1.53,6.53,-2.89,13.08,-3.55,19.74"]]},"U":{"w":24.56,"p":[[0,15.39,"m 0,0 c 0,0,3.69,-6.48,5.85,-4.82,3.35,2.58,-4.46,18.12,1.78,19.5,7.19,1.59,11.32,-19.78,11.32,-19.78,0.62,0,-4.81,16.86,0.14,19.69,1.97,1.13,5.47,-4.07,5.47,-4.07"]]},"V":{"w":17.99,"p":[[0,20.86,"m 0,0 c 0,0,-4.01,19.08,2.62,20.11,7.13,1.11,13.91,-20.05,8.61,-20.25,-7.85,-0.31,-2.4,13.73,5.57,11.51"]]},"W":{"w":29.56,"p":[[0,20.96,"m 0,0 c 0,0,-4.14,19.08,2.29,20.3,6.92,1.31,9.31,-19.55,9.31,-19.55,0,0,-2.97,18.87,3.32,19.5,7.02,0.71,13.28,-20.41,7.87,-20.37,-8.17,0.06,-2.56,14.91,5.46,11.63"]]},"X":{"w":19.78,"p":[[0,17.08,"m 0,0 c 0,0,3.04,-3.6,5.1,-2.95,6.76,2.13,3.08,17.53,9.96,19.22,2.27,0.56,4.72,-4.54,4.72,-4.54"],[0.14,0.94,"m 0,0 c 6.2,-6.71,11.9,-13.51,17.35,-20.35"]]},"Y":{"w":23.11,"p":[[0,15.81,"m 0,0 c 0,0,4.31,-5.78,6.36,-4.26,3.76,2.79,-3.59,14.84,1.64,15.95,7.78,1.65,11.12,-16.18,10.99,-16.18,1.03,5.89,-3.97,34.04,-10.9,26.99,-6.44,-6.55,14.64,-12.18,15.01,-11.41"]]},"Z":{"w":18.85,"p":[[0,13.19,"m 0,0 c 0,0,-0.97,-4.01,0.28,-5.24,3.41,-3.34,14.31,-0.47,14.31,-0.47,0,0,-14.35,20.13,-15.62,18.1,-4.83,-7.69,16.89,6.86,18.15,-4.07"]]},"[":{"w":8.8,"p":[[0,22.29,"m 0,0 c -1.96,-0.23,-3.92,-0.29,-5.89,0,-1.38,7.66,-2.41,15.38,-2.91,23.22,1.93,0.22,3.81,0.3,5.56,0"]]},"\\":{"w":6.68,"p":[[0,23.02,"m 0,0 c 2.55,8.18,4.83,15.95,6.68,22.56"]]},"]":{"w":8.75,"p":[[0,22.13,"m 0,0 c 2.03,-0.06,4.05,-0.2,6.08,0.09,-0.89,7.67,-1.79,15.34,-3.04,23.01,-1.99,0.15,-3.84,0.04,-5.71,-0.05"]]},"^":{"w":10.71,"p":[[0,2.06,"m 0,0 c 2.2,-3.66,4.4,-7.33,6.59,-10.99,1.37,3.71,2.74,7.42,4.12,11.13"]]},"_":{"w":8.56,"p":[[0,0.52,"m 0,0 c 2.85,0.03,5.33,0.05,8.56,-0.09"]]},"`":{"w":4.15,"p":[[0,13.85,"m 0,0 c -1.05,-2.19,-2.51,-7.41,-3.65,-6.83,-1.9,0.97,2.14,4.86,3.65,6.83 z"]]},"a":{"w":7.99,"p":[[0,10.67,"m 0,0 c -4.65,-1.48,-10.02,8.5,-4.58,10.34,3.37,1.14,5.71,-9.96,5.71,-9.96,-0.68,3.31,-0.95,6.61,-0.65,9.92"]]},"b":{"w":8.46,"p":[[0,7.58,"m 0,0 c 1.97,-1.36,10.73,-13.11,6.36,-15.15,-3.77,-1.76,-10.53,22.06,-3.65,22.22,5.1,0.11,6.9,-6.95,4.35,-9.12,-2.89,-2.46,-5.61,0.49,-7.06,2.06 z"]]},"c":{"w":8.3,"p":[[0,6.88,"m 0,0 c 0,0,2.49,-3.55,-0.51,-3.98,-6.04,-0.85,-7.49,9.78,-2.1,10.38,2.63,0.29,5.09,-2.77,4.96,-3.79"]]},"d":{"w":12.14,"p":[[0,10.85,"m 0,0 c -4.97,-0.46,-9.16,7.22,-4.91,10.2,4.61,3.23,13.37,-22.06,9.35,-22.36,-6.7,-0.5,-3.66,22.87,-2.34,22.59"]]},"e":{"w":8.76,"p":[[0,4.49,"m 0,0 c 2.47,0.67,9.73,-4.04,4.96,-6.41,-5.42,-2.69,-9.92,10.86,-2.39,10.48,3.41,-0.17,4.77,-3.37,4.77,-3.37"]]},"f":{"w":9.7,"p":[[0,7.67,"m 0,0 c 2.32,0.06,12.76,-13.55,6.92,-15.25,-7.52,-2.19,-9.4,30.33,-5.05,30.26,4.41,-0.07,1.31,-13.1,1.31,-13.1,2.08,0.22,4.12,0.22,6.08,-0.19"]]},"g":{"w":8.94,"p":[[0,10.9,"m 0,0 c -4.71,-1.18,-8.36,7.95,-5.1,9.78,3.19,1.78,6.22,-9.03,6.22,-9.03,0.53,5,-3.1,21.64,-6.74,20.95,-6.33,-1.19,3.16,-10.6,5.19,-9.96"]]},"h":{"w":7.48,"p":[[0,9.48,"m 0,0 c 1.7,-1.13,9.79,-13.35,4.66,-13.72,-4.27,-0.3,-5.06,12.89,-5.33,22.59,-0.48,-0.02,3.89,-12.05,6.92,-10.06,1.4,0.92,-0.49,10.31,-0.23,10.27"]]},"i":{"w":3.39,"p":[[0,11.42,"m 0,0 c -0.86,3.84,-1.4,7.54,-1.64,11.13"],[0.68,16.15,"m 0,0 c 1.61,0.06,1.29,2.36,-0.17,2.36,-1.7,0.01,-1.38,-2.42,0.17,-2.36 z"]]},"j":{"w":10.14,"p":[[0,11.37,"m 0,0 c -0.43,7.01,-2.82,22.75,-6.41,22.31,-6.12,-0.74,1.52,-10.33,4.68,-10.34"],[0.35,16.06,"m 0,0 c 1.61,0.06,1.29,2.36,-0.17,2.36,-1.7,0.01,-1.38,-2.42,0.17,-2.36 z"]]},"k":{"w":9.79,"p":[[0,8.28,"m 0,0 c 0,0,10.36,-12.67,5.66,-14.13,-4.31,-1.34,-6.45,15.57,-5.99,21.89,0,0,4.67,-11.63,8.04,-9.31,2.48,1.71,-0.35,4.78,-2.67,5.85,-1.96,0.9,3.25,4.86,4.35,3.23"]]},"l":{"w":8.03,"p":[[0,3.7,"m 0,0 c 0,0,11.91,-18.94,5.57,-19.08,-4.87,-0.11,-9.49,20.76,-2.9,22.17,1.85,0.4,3.74,-1.82,3.74,-1.82"]]},"m":{"w":14.27,"p":[[0,11.09,"m 0,0 c -1.21,3.64,-0.83,7.15,-0.42,10.66,0,0,4.01,-12.33,6.74,-10.8,1.53,0.86,-1.3,11.02,-0.61,10.85,0,0,2.33,-10.68,6.74,-10.43,2.44,0.14,-0.35,10.57,0.14,10.57"]]},"n":{"w":7.43,"p":[[0,11.46,"m 0,0 c -0.73,3.66,-1.11,7.33,-0.84,10.99,0,0,3.13,-11.02,6.5,-10.52,2.08,0.3,-0.42,10.74,0.19,10.57"]]},"o":{"w":8.58,"p":[[0,10.67,"m 0,0 c 5,0.45,4.56,9.81,-1.26,9.96,-5.48,0.15,-5.18,-10.54,1.26,-9.96 z"]]},"p":{"w":13.38,"p":[[0,10.95,"m 0,0 c -0.02,1.84,1.22,20.67,-3.04,21.66,-7.74,1.8,2.59,-23.46,8.61,-21.42,5.67,1.92,-2.16,11.27,-5.38,10.06"]]},"q":{"w":8.65,"p":[[0,11.04,"m 0,0 c -4.22,-1.54,-10.65,8.44,-5.19,10.48,4.06,1.52,6.55,-11.04,6.55,-11.04,-1.43,6.77,-2.73,13.11,-3.18,19.88"]]},"r":{"w":8.86,"p":[[0,11.42,"m 0,0 c -0.64,3.64,-1.15,7.28,-0.8,10.8,0,0,3.09,-11.28,7.06,-10.2,1.82,0.5,-1.49,4.2,0.19,4.91,0.72,0.3,1.5,-1.45,1.5,-1.45"]]},"s":{"w":8.15,"p":[[0,2.53,"m 0,0 c -0.26,0,8.53,-9.14,5.43,-9.35,-3.79,-0.26,6.34,8.26,1.26,11.13,-1.72,0.98,-3.79,-0.98,-3.79,-0.98"]]},"t":{"w":10.48,"p":[[0,10.48,"m 0,0 c 0,0,9.3,-9.04,4.12,-10.71,-4.11,-1.33,-6.61,19.28,-2.85,20.39,2.57,0.76,3.21,-0.71,3.98,-2.06"],[-4.3,10.29,"m 0,0 c 2.48,-0.25,6.27,-0.22,10.48,-0.09"]]},"u":{"w":7.53,"p":[[0,11.37,"m 0,0 c 0,0,-3.77,9.73,-0.61,10.99,2.85,1.14,5.49,-10.99,6.27,-10.99,-1.08,3.65,-1.37,7.48,-0.56,10.94"]]},"v":{"w":7.62,"p":[[0,11.42,"m 0,0 c 0.4,3.59,0.53,7.17,1.5,10.76,2.59,-3.6,4.35,-6.73,6.13,-10.71"]]},"w":{"w":13.75,"p":[[0,10.99,"m 0,0 c 0.45,3.49,-0.15,10.56,1.36,10.48,1.99,0.24,3.75,-6.63,5.38,-10.01,0.21,3.42,-0.18,10.09,1.22,10.06,1.62,0.14,3.87,-6.74,5.8,-10.1"]]},"x":{"w":12.39,"p":[[0,8.2,"m 0,0 c -1.05,-1.34,1.14,-3.73,2.98,-2.12,2.56,2.25,0.99,9.86,-2.41,9.69,-3.09,-0.15,-1.42,-4,-1.42,-4"],[9.06,8.27,"m 0,0 c 0,-0.17,1.05,-2.87,-0.63,-2.78,-4.14,0.22,-5.74,9.76,-2.25,10.42,2.31,0.44,4.89,-3.8,4.89,-3.8"]]},"y":{"w":8.87,"p":[[0,11.37,"m 0,0 c 0,0,-3.96,9.93,-0.51,10.43,3.88,0.56,6.45,-10.34,6.45,-10.34,-0.77,4.42,-2.92,22.19,-6.36,21.94,-5.98,-0.45,0.05,-10.35,4.3,-9.68"]]},"z":{"w":9.92,"p":[[0,10.25,"m 0,0 c 2.81,0.02,5.61,0.4,8.42,-0.14,-4.72,2.96,-6.82,5.3,-9.07,9.78,3.36,0.12,6.68,0.16,9.92,-0.09"]]},"{":{"w":12.1,"p":[[0,22.42,"m 0,0 c -11.03,-2.16,-2.06,12.1,-12.1,11.51,9.82,-0.58,-1.56,14.34,9.86,12.04"]]},"|":{"w":4.56,"p":[[0,23.15,"m 0,0 c -1.42,10.09,-2.87,19.7,-4.56,30.43"]]},"}":{"w":11.71,"p":[[0,22.16,"m 0,0 c 10.37,-1.33,-0.54,10.82,9.46,11.38,-9.73,0.64,-2.54,12.63,-11.71,12.24"]]},"~":{"w":12.83,"p":[[0,5.23,"m 0,0 c 0,0,1.1,-3.72,2.65,-3.84,2.67,-0.2,4.3,3.97,6.95,3.97,2.24,0,3.24,-4.03,3.24,-4.03"]]}};

  var DOT_CHARS = { i: 1, j: 1, '.': 1, ':': 1, ';': 1, '!': 1, '?': 1 };

  function clampDot(v) {
    return v < -1 ? -1 : v > 1 ? 1 : v;
  }

  function hypot2(dx, dy) {
    return Math.sqrt(dx * dx + dy * dy);
  }

  /**
   * 解析单条 SVG path 字符串 (支持 m/M, l/L, h/H, v/V, c/C, s/S, q/Q, z/Z)
   * 按三次贝塞尔估算弧长自适应细分，并返回在 Vara 坐标系下平移 (x + mx, y - my) 后的点列
   */
  function parseSvgPathToPoints(d, mx, my) {
    var tokens = d.match(/[a-zA-Z]|[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?/g) || [];
    var i = 0;
    var cmd = '';
    var cx = 0;
    var cy = 0;
    var sx = 0;
    var sy = 0;
    var lastCtrlX = 0;
    var lastCtrlY = 0;
    var prevCmd = '';
    var pts = [];

    function nextNum() {
      return parseFloat(tokens[i++]);
    }

    function hasMoreNums() {
      return i < tokens.length && !/^[a-zA-Z]$/.test(tokens[i]);
    }

    function pushPt(x, y) {
      var px = x + mx;
      var py = y - my;
      if (pts.length > 0) {
        var prev = pts[pts.length - 1];
        if (hypot2(px - prev[0], py - prev[1]) < 1e-4) return;
      }
      pts.push([px, py]);
    }

    while (i < tokens.length) {
      if (/^[a-zA-Z]$/.test(tokens[i])) {
        cmd = tokens[i++];
      }
      if (cmd === 'm' || cmd === 'M') {
        var mx0 = nextNum();
        var my0 = nextNum();
        cx = cmd === 'm' ? cx + mx0 : mx0;
        cy = cmd === 'm' ? cy + my0 : my0;
        sx = cx;
        sy = cy;
        pushPt(cx, cy);
        prevCmd = cmd;
        cmd = cmd === 'm' ? 'l' : 'L';
        while (hasMoreNums()) {
          var lx0 = nextNum();
          var ly0 = nextNum();
          cx = cmd === 'l' ? cx + lx0 : lx0;
          cy = cmd === 'l' ? cy + ly0 : ly0;
          pushPt(cx, cy);
        }
      } else if (cmd === 'l' || cmd === 'L') {
        while (hasMoreNums()) {
          var lx = nextNum();
          var ly = nextNum();
          cx = cmd === 'l' ? cx + lx : lx;
          cy = cmd === 'l' ? cy + ly : ly;
          pushPt(cx, cy);
        }
        prevCmd = cmd;
      } else if (cmd === 'h' || cmd === 'H') {
        while (hasMoreNums()) {
          var hx = nextNum();
          cx = cmd === 'h' ? cx + hx : hx;
          pushPt(cx, cy);
        }
        prevCmd = cmd;
      } else if (cmd === 'v' || cmd === 'V') {
        while (hasMoreNums()) {
          var vy = nextNum();
          cy = cmd === 'v' ? cy + vy : vy;
          pushPt(cx, cy);
        }
        prevCmd = cmd;
      } else if (cmd === 'c' || cmd === 'C') {
        while (hasMoreNums()) {
          var x1 = nextNum();
          var y1 = nextNum();
          var x2 = nextNum();
          var y2 = nextNum();
          var x = nextNum();
          var y = nextNum();
          var isRel = cmd === 'c';
          var ax1 = isRel ? cx + x1 : x1;
          var ay1 = isRel ? cy + y1 : y1;
          var ax2 = isRel ? cx + x2 : x2;
          var ay2 = isRel ? cy + y2 : y2;
          var ex = isRel ? cx + x : x;
          var ey = isRel ? cy + y : y;

          var chord = hypot2(ex - cx, ey - cy);
          var poly = hypot2(ax1 - cx, ay1 - cy) + hypot2(ax2 - ax1, ay2 - ay1) + hypot2(ex - ax2, ey - ay2);
          var estLen = (chord + poly) * 0.5;
          var steps = Math.max(10, Math.min(28, Math.ceil(estLen * 2.2)));

          for (var s = 1; s <= steps; s++) {
            var t = s / steps;
            var mt = 1 - t;
            var mt2 = mt * mt;
            var t2 = t * t;
            var bx = mt2 * mt * cx + 3 * mt2 * t * ax1 + 3 * mt * t2 * ax2 + t2 * t * ex;
            var by = mt2 * mt * cy + 3 * mt2 * t * ay1 + 3 * mt * t2 * ay2 + t2 * t * ey;
            pushPt(bx, by);
          }
          lastCtrlX = ax2;
          lastCtrlY = ay2;
          cx = ex;
          cy = ey;
          prevCmd = cmd;
        }
      } else if (cmd === 's' || cmd === 'S') {
        while (hasMoreNums()) {
          var sx1 = prevCmd === 'c' || prevCmd === 'C' || prevCmd === 's' || prevCmd === 'S' ? 2 * cx - lastCtrlX : cx;
          var sy1 = prevCmd === 'c' || prevCmd === 'C' || prevCmd === 's' || prevCmd === 'S' ? 2 * cy - lastCtrlY : cy;
          var sx2 = nextNum();
          var sy2 = nextNum();
          var sxEnd = nextNum();
          var syEnd = nextNum();
          var isRelS = cmd === 's';
          var ax2s = isRelS ? cx + sx2 : sx2;
          var ay2s = isRelS ? cy + sy2 : sy2;
          var exs = isRelS ? cx + sxEnd : sxEnd;
          var eys = isRelS ? cy + syEnd : syEnd;
          var estLenS = hypot2(exs - cx, eys - cy) + hypot2(ax2s - sx1, ay2s - sy1);
          var stepsS = Math.max(10, Math.min(26, Math.ceil(estLenS * 2.0)));
          for (var ss = 1; ss <= stepsS; ss++) {
            var ts = ss / stepsS;
            var mts = 1 - ts;
            var bxs = mts * mts * mts * cx + 3 * mts * mts * ts * sx1 + 3 * mts * ts * ts * ax2s + ts * ts * ts * exs;
            var bys = mts * mts * mts * cy + 3 * mts * mts * ts * sy1 + 3 * mts * ts * ts * ay2s + ts * ts * ts * eys;
            pushPt(bxs, bys);
          }
          lastCtrlX = ax2s;
          lastCtrlY = ay2s;
          cx = exs;
          cy = eys;
          prevCmd = cmd;
        }
      } else if (cmd === 'q' || cmd === 'Q') {
        while (hasMoreNums()) {
          var qx1 = nextNum();
          var qy1 = nextNum();
          var qx = nextNum();
          var qy = nextNum();
          var isRelQ = cmd === 'q';
          var aqx1 = isRelQ ? cx + qx1 : qx1;
          var aqy1 = isRelQ ? cy + qy1 : qy1;
          var eqx = isRelQ ? cx + qx : qx;
          var eqy = isRelQ ? cy + qy : qy;
          var stepsQ = 14;
          for (var sq = 1; sq <= stepsQ; sq++) {
            var tq = sq / stepsQ;
            var mtq = 1 - tq;
            var bxq = mtq * mtq * cx + 2 * mtq * tq * aqx1 + tq * tq * eqx;
            var byq = mtq * mtq * cy + 2 * mtq * tq * aqy1 + tq * tq * eqy;
            pushPt(bxq, byq);
          }
          cx = eqx;
          cy = eqy;
          prevCmd = cmd;
        }
      } else if (cmd === 'z' || cmd === 'Z') {
        if (hypot2(sx - cx, sy - cy) > 0.05) {
          pushPt(sx, sy);
        }
        cx = sx;
        cy = sy;
        prevCmd = cmd;
      } else {
        i++;
      }
    }

    return pts;
  }

  // 缓存解析并标准化后的字形数据
  var PARSED_GLYPHS = {};

  function getParsedGlyph(ch) {
    if (Object.prototype.hasOwnProperty.call(PARSED_GLYPHS, ch)) {
      return PARSED_GLYPHS[ch];
    }
    var raw = PACIFICO_FONT[ch];
    if (!raw && ch >= 'A' && ch <= 'Z') raw = PACIFICO_FONT[ch.toLowerCase()];
    if (!raw && ch >= 'a' && ch <= 'z') raw = PACIFICO_FONT[ch.toUpperCase()];
    if (!raw) {
      PARSED_GLYPHS[ch] = null;
      return null;
    }

    var strokes = [];
    var minX = Infinity;
    var maxX = -Infinity;
    var minY = Infinity;
    var maxY = -Infinity;

    for (var s = 0; s < raw.p.length; s++) {
      var entry = raw.p[s];
      var pts = parseSvgPathToPoints(entry[2], entry[0], entry[1]);
      if (pts.length < 2) continue;

      var isDot = Boolean(
        DOT_CHARS[ch] &&
        ((ch === 'i' || ch === 'j' || ch === '?' || ch === '!') ? s === 1 : true)
      );

      for (var k = 0; k < pts.length; k++) {
        if (pts[k][0] < minX) minX = pts[k][0];
        if (pts[k][0] > maxX) maxX = pts[k][0];
        if (pts[k][1] < minY) minY = pts[k][1];
        if (pts[k][1] > maxY) maxY = pts[k][1];
      }

      strokes.push({
        penDown: true,
        isDot: isDot,
        points: pts
      });
    }

    if (strokes.length === 0) {
      PARSED_GLYPHS[ch] = null;
      return null;
    }

    // 针对小写 'o'：PacificoSLO 原路径为闭合椭圆，在顶部中右起止 (oEnd ≈ [maxX-1.5, -10.67])。
    // 直接沿外轮廓右上方微出一条短水平小挑尾（oEnd -> [maxX + 0.65, oEnd[1] + 0.55]），就像 Pacifico 原生字体
    // 顶部右侧的平顺小出锋，既自然衔接下一个字母，又保持 'o' 饱满圆圈不被割裂！
    if (ch === 'o' && strokes.length === 1) {
      var oPts = strokes[0].points;
      var oEnd = oPts[oPts.length - 1];
      var oOutEnd = [maxX + 0.65, oEnd[1] + 1.15];
      var oOutC1 = [oEnd[0] + 1.15, oEnd[1] - 0.15];
      var oOutC2 = [maxX + 0.25, oEnd[1] + 0.55];
      for (var os = 1; os <= 6; os++) {
        var ot = os / 6;
        var omt = 1 - ot;
        var ox = omt * omt * omt * oEnd[0] + 3 * omt * omt * ot * oOutC1[0] + 3 * omt * ot * ot * oOutC2[0] + ot * ot * ot * oOutEnd[0];
        var oy = omt * omt * omt * oEnd[1] + 3 * omt * omt * ot * oOutC1[1] + 3 * omt * ot * ot * oOutC2[1] + ot * ot * ot * oOutEnd[1];
        oPts.push([ox, oy]);
        if (ox > maxX) maxX = ox;
      }
    }

    // 针对大写 'W'：微调尖顶折返，去除纯硬折返角造成的丝带双层叠压，使 W 顶峰顺滑过渡并顺接 W->e
    if (ch === 'W' && strokes.length === 1) {
      var wPts = strokes[0].points;
      var wEnd = wPts[wPts.length - 1];
      if (wEnd[1] > -12.0 && wEnd[1] < -6.0) {
        var wc1 = [wEnd[0] + 0.65, wEnd[1] + 0.65];
        var wc2 = [wEnd[0] + 1.1, wEnd[1] + 1.55];
        var wTarget = [maxX + 0.35, wEnd[1] + 1.95];
        for (var ws = 1; ws <= 6; ws++) {
          var wt = ws / 6;
          var wmt = 1 - wt;
          var wx = wmt * wmt * wmt * wEnd[0] + 3 * wmt * wmt * wt * wc1[0] + 3 * wmt * wt * wt * wc2[0] + wt * wt * wt * wTarget[0];
          var wy = wmt * wmt * wmt * wEnd[1] + 3 * wmt * wmt * wt * wc1[1] + 3 * wmt * wt * wt * wc2[1] + wt * wt * wt * wTarget[1];
          wPts.push([wx, wy]);
          if (wx > maxX) maxX = wx;
        }
      }
    }

    // 针对小写 'a'：确保收笔在右下基线微微上扬；针对小写 'r'/'v'/'w' 增加微连笔延展
    if (ch === 'a' && strokes.length === 1) {
      var aPts = strokes[0].points;
      var aEnd = aPts[aPts.length - 1];
      aPts.push([aEnd[0] + 0.55, aEnd[1] - 0.65]);
      if (aEnd[0] + 0.55 > maxX) maxX = aEnd[0] + 0.55;
    }

    // 左对齐归零到 x = 0，使字宽测量与光学字距精准可控
    var boxW = Math.max(1.2, maxX - minX);
    for (var nsIdx = 0; nsIdx < strokes.length; nsIdx++) {
      var sPts = strokes[nsIdx].points;
      for (var npIdx = 0; npIdx < sPts.length; npIdx++) {
        sPts[npIdx][0] -= minX;
      }
    }

    var normalized = {
      ch: ch,
      boxW: boxW,
      advW: raw.w || boxW,
      minY: minY,
      maxY: maxY,
      strokes: strokes
    };
    PARSED_GLYPHS[ch] = normalized;
    return normalized;
  }

  function isLowerAscii(ch) {
    return ch >= 'a' && ch <= 'z';
  }

  function isUpperAscii(ch) {
    return ch >= 'A' && ch <= 'Z';
  }

  function computeOpticalAdvance(prevCh, prevGlyph, curCh, curGlyph) {
    var base = prevGlyph.boxW;
    if (!prevCh || !curCh) return base;

    // 标点或圆点窄字符留少量呼吸空间
    if (prevCh === '!' || prevCh === '?' || prevCh === ':' || prevCh === ';' || prevCh === '.') {
      return base + 2.2;
    }
    if (curCh === '!' || curCh === '?' || curCh === '.' || curCh === ',') {
      return base + 1.0;
    }

    // 小写接小写：保持紧凑手写字距，圆腹字母前适当放宽呼吸空间
    if (isLowerAscii(prevCh) && isLowerAscii(curCh)) {
      if (prevCh === 'o') {
        return base + 0.15;
      }
      if ('acdgopq'.indexOf(curCh) !== -1) {
        return base + 0.35;
      }
      if (prevCh === 'c' || prevCh === 'e' || prevCh === 'r' || prevCh === 's' || prevCh === 'l') {
        return base - 0.35;
      }
      if (prevCh === 'v' || prevCh === 'w') {
        return base - 0.45;
      }
      return base - 0.25;
    }

    // 大写接小写：如 W->e, H->a, A->l, G->e 适度紧凑贴近
    if (isUpperAscii(prevCh) && isLowerAscii(curCh)) {
      if (prevCh === 'W' || prevCh === 'V' || prevCh === 'T' || prevCh === 'F' || prevCh === 'P') {
        return base - 0.85;
      }
      if (prevCh === 'H') {
        return base + 0.55;
      }
      if (prevCh === 'A' || prevCh === 'L' || prevCh === 'C' || prevCh === 'E') {
        return base - 0.35;
      }
      return base - 0.20;
    }

    return base + 0.55;
  }

  /**
   * 为连续点列计算局部曲率与笔压；并在极尖折返点附近标记微柔化
   */
  function getPointTangent(pts, atEnd) {
    if (!pts || pts.length < 2) return [1, 0];
    var a = atEnd ? pts[Math.max(0, pts.length - 3)] : pts[0];
    var b = atEnd ? pts[pts.length - 1] : pts[Math.min(pts.length - 1, 2)];
    var dx = b[0] - a[0];
    var dy = b[1] - a[1];
    var len = hypot2(dx, dy) || 1;
    return [dx / len, dy / len];
  }

  /**
   * 在前后两个几何流向自然的笔划端点之间构造 C1 切线连续三次贝塞尔连笔桥
   */
  function buildLigaturePoints(p0, tOut, p3, tIn) {
    var dist = hypot2(p3[0] - p0[0], p3[1] - p0[1]);
    var handle = Math.max(0.65, Math.min(3.2, dist * 0.42));
    var p1 = [p0[0] + tOut[0] * handle, p0[1] + tOut[1] * handle];
    var p2 = [p3[0] - tIn[0] * handle, p3[1] - tIn[1] * handle];

    // 略微柔和下兜，避免连笔穿过字肚偏高；若起点与终点都在高位（例如 o->m 顶部平滑过渡），则保持高位微弧衔接
    var midY = (p0[1] + p3[1]) * 0.5;
    if (p0[1] > -8.0 && midY < -5.5 && p1[1] < midY) {
      p1[1] = (p1[1] + midY + 0.4) * 0.5;
    }

    var steps = Math.max(8, Math.min(18, Math.ceil(dist * 3.0)));
    var pts = [];
    for (var i = 0; i <= steps; i++) {
      var t = i / steps;
      var mt = 1 - t;
      var mt2 = mt * mt;
      var t2 = t * t;
      pts.push([
        mt2 * mt * p0[0] + 3 * mt2 * t * p1[0] + 3 * mt * t2 * p2[0] + t2 * t * p3[0],
        mt2 * mt * p0[1] + 3 * mt2 * t * p1[1] + 3 * mt * t2 * p2[1] + t2 * t * p3[1]
      ]);
    }
    return pts;
  }

  /**
   * 判断前一字符主笔末尾与后一字符首笔起点是否适合画真实连笔游丝
   * 规则：绝不斜穿圆腹（a/c/d/g/o/q/p/j 起笔都在字宽偏右），也不从 i/j/t 第二笔点横硬拉
   */
  function canConnectLigature(prevPlaced, nextPlaced) {
    if (!prevPlaced || !nextPlaced) return false;
    // 只有英文字母间做连笔；数字与标点保持干净独立起收笔
    if (!((isLowerAscii(prevPlaced.ch) || isUpperAscii(prevPlaced.ch)) && isLowerAscii(nextPlaced.ch))) {
      return false;
    }
    // 跳过末端有高空附笔的字母（如 i/j 的点、t 的横、x 的交叉笔），由这些字母的主笔停顿或自然提笔衔接
    if (prevPlaced.strokes.length > 1 && (prevPlaced.ch === 'i' || prevPlaced.ch === 'j' || prevPlaced.ch === 't' || prevPlaced.ch === 'x')) {
      return false;
    }
    // 圆腹右上起笔字母、或本身左偏独立字母不强制硬连，保留真实提笔呼吸
    if ('acdgijopqtxz'.indexOf(nextPlaced.ch) !== -1) {
      return false;
    }

    var prevMain = prevPlaced.strokes[prevPlaced.strokes.length - 1];
    var nextMain = nextPlaced.strokes[0];
    if (!prevMain || !nextMain || prevMain.isDot || nextMain.isDot) return false;

    var pEnd = prevMain.points[prevMain.points.length - 1];
    var nStart = nextMain.points[0];

    var prevLocalEndX = pEnd[0] - prevPlaced.x;
    var nextLocalStartX = nStart[0] - nextPlaced.x;
    var dx = nStart[0] - pEnd[0];
    var dist = hypot2(dx, nStart[1] - pEnd[1]);

    if (prevLocalEndX < prevPlaced.boxW - 3.2) return false;
    if (nextLocalStartX > Math.min(3.4, nextPlaced.boxW * 0.42)) return false;
    if (pEnd[1] < -12.2 || pEnd[1] > 1.6) return false;
    if (nStart[1] < -12.4 || nStart[1] > -0.8) return false;
    if (dx < -1.4 || dist < 0.2 || dist > 8.2) return false;

    return true;
  }

  function offsetPoints(pts, dx, dy) {
    var out = new Array(pts.length);
    for (var i = 0; i < pts.length; i++) {
      out[i] = [pts[i][0] + dx, pts[i][1] + dy];
    }
    return out;
  }

  function buildAsciiWordSegments(word, startX) {
    var trimmed = word.trim();
    if (!trimmed) return { segments: [], endRawX: startX, endRawY: -3.5 };

    var placedChars = [];
    var cursorX = startX;
    var prevCh = '';
    var prevGlyph = null;

    for (var i = 0; i < trimmed.length; i++) {
      var ch = trimmed[i];
      var glyph = getParsedGlyph(ch);
      if (!glyph) continue;

      if (prevGlyph) {
        cursorX += computeOpticalAdvance(prevCh, prevGlyph, ch, glyph);
      }

      var placedStrokes = [];
      for (var s = 0; s < glyph.strokes.length; s++) {
        placedStrokes.push({
          penDown: true,
          isDot: glyph.strokes[s].isDot,
          isLigature: false,
          points: offsetPoints(glyph.strokes[s].points, cursorX, 0)
        });
      }

      placedChars.push({
        ch: ch,
        x: cursorX,
        boxW: glyph.boxW,
        isUpper: isUpperAscii(ch),
        strokes: placedStrokes
      });

      prevCh = ch;
      prevGlyph = glyph;
    }

    if (placedChars.length === 0) {
      return { segments: [], endRawX: startX, endRawY: -3.5 };
    }

    var segs = [];
    var lastDownPt = null;

    for (var c = 0; c < placedChars.length; c++) {
      var item = placedChars[c];
      var baseP = item.isUpper ? 1.08 : 0.98;

      if (c > 0) {
        var prevItem = placedChars[c - 1];
        var nextFirstStroke = item.strokes[0];
        var nextStart = nextFirstStroke.points[0];

        if (canConnectLigature(prevItem, item)) {
          var prevLastStroke = prevItem.strokes[prevItem.strokes.length - 1];
          var prevEnd = prevLastStroke.points[prevLastStroke.points.length - 1];
          var tOut = getPointTangent(prevLastStroke.points, true);
          var tIn = getPointTangent(nextFirstStroke.points, false);
          var ligPts = buildLigaturePoints(prevEnd, tOut, nextStart, tIn);
          segs.push({
            penDown: true,
            isLigature: true,
            isDot: false,
            basePressure: 0.72,
            points: ligPts
          });
        } else if (lastDownPt && hypot2(nextStart[0] - lastDownPt[0], nextStart[1] - lastDownPt[1]) > 0.15) {
          segs.push({
            penDown: false,
            isLigature: false,
            isDot: false,
            basePressure: 0.35,
            points: [lastDownPt, nextStart]
          });
        }
      }

      for (var st = 0; st < item.strokes.length; st++) {
        var curSt = item.strokes[st];
        if (st > 0 && lastDownPt) {
          var stStart = curSt.points[0];
          if (hypot2(stStart[0] - lastDownPt[0], stStart[1] - lastDownPt[1]) > 0.15) {
            segs.push({
              penDown: false,
              isLigature: false,
              isDot: false,
              basePressure: 0.35,
              points: [lastDownPt, stStart]
            });
          }
        }
        segs.push({
          penDown: true,
          isLigature: false,
          isDot: curSt.isDot,
          basePressure: curSt.isDot ? 1.05 : baseP,
          points: curSt.points
        });
        lastDownPt = curSt.points[curSt.points.length - 1];
      }
    }

    var lastItem = placedChars[placedChars.length - 1];
    var maxEndX = lastItem.x + lastItem.boxW;
    var endY = lastDownPt ? lastDownPt[1] : -3.5;

    return {
      segments: segs,
      endRawX: Math.max(maxEndX, lastDownPt ? lastDownPt[0] : maxEndX),
      lastStrokeEnd: lastDownPt || [maxEndX, endY],
      lastChar: lastItem.ch
    };
  }

  function resampleSegment(rawPts, stepLen, penDown, basePressure, isLigature, isDot) {
    if (rawPts.length < 2) return [];
    var cum = [0];
    for (var i = 1; i < rawPts.length; i++) {
      cum.push(cum[i - 1] + hypot2(rawPts[i][0] - rawPts[i - 1][0], rawPts[i][1] - rawPts[i - 1][1]));
    }
    var segLen = cum[cum.length - 1];
    if (segLen < 1e-4) return [];

    var count = penDown ? Math.max(isDot ? 6 : 10, Math.ceil(segLen / stepLen)) : 4;
    var out = [];
    var cursor = 0;

    for (var k = 0; k <= count; k++) {
      var target = (k / count) * segLen;
      while (cursor < cum.length - 2 && cum[cursor + 1] < target) cursor++;
      var segSpan = cum[cursor + 1] - cum[cursor];
      var frac = segSpan > 1e-6 ? (target - cum[cursor]) / segSpan : 0;
      var x = rawPts[cursor][0] + (rawPts[cursor + 1][0] - rawPts[cursor][0]) * frac;
      var y = rawPts[cursor][1] + (rawPts[cursor + 1][1] - rawPts[cursor][1]) * frac;

      var u = k / count;
      var taper = 1.0;
      if (penDown && !isDot && !isLigature) {
        if (u < 0.04) taper = 0.76 + 0.24 * (u / 0.04);
        else if (u > 0.96) taper = 0.76 + 0.24 * ((1 - u) / 0.04);
      }
      out.push({
        x: x,
        y: y,
        penDown: penDown,
        isDot: Boolean(isDot),
        isLigature: Boolean(isLigature),
        basePressure: basePressure * taper
      });
    }
    return out;
  }

  function hasNonLatinOrCJK(str) {
    return /[\u4e00-\u9fff\u3040-\u30ff\uac00-\ud7af]/.test(str);
  }

  /**
   * 构造欢迎词路径：
   * - nickname 为空：仅居中手写 "Welcome"
   * - nickname 为英文/数字：居中手写 "Welcome <nickname>"
   * - nickname 含中文（测试版）："Welcome" 连笔手写 + 中文手写行楷光绘，联合居中并衔接末尾弧线
   */
  function buildGreetingPath(nickname, canvasWidth, canvasHeight) {
    var cleanNick = typeof nickname === 'string' ? nickname.trim().slice(0, 24) : '';
    var hasCJK = hasNonLatinOrCJK(cleanNick);

    var welcomeBuilt = buildAsciiWordSegments('Welcome', 0);
    var segments = welcomeBuilt.segments.slice();
    var cursorX = welcomeBuilt.endRawX + 8.4;
    var prevEnd = welcomeBuilt.lastStrokeEnd;
    var cjkRawInfo = null;

    if (cleanNick && !hasCJK) {
      var words = cleanNick.split(/\s+/).filter(Boolean);
      for (var wIdx = 0; wIdx < words.length; wIdx++) {
        var built = buildAsciiWordSegments(words[wIdx], cursorX);
        if (built.segments.length === 0) continue;

        var firstStart = built.segments[0].points[0];
        segments.push({
          penDown: false,
          isLigature: false,
          isDot: false,
          basePressure: 0.35,
          points: [
            prevEnd,
            [(prevEnd[0] + firstStart[0]) * 0.5, -10.5],
            firstStart
          ]
        });
        for (var k = 0; k < built.segments.length; k++) {
          segments.push(built.segments[k]);
        }
        prevEnd = built.lastStrokeEnd;
        cursorX = built.endRawX + 8.4;
      }
    } else if (cleanNick && hasCJK) {
      var estRawWidth = 0;
      for (var c = 0; c < cleanNick.length; c++) {
        estRawWidth += /[\u0000-\u00ff]/.test(cleanNick[c]) ? 9.5 : 17.5;
      }
      cjkRawInfo = {
        text: cleanNick,
        startRawX: cursorX,
        rawWidth: Math.max(18, estRawWidth),
        rawHeight: 20.0
      };
    }

    // 纯英文整句尾端：若停在基线偏低位置（非点/非高层收尾），加一条优雅的轻扬小收锋衔接 Stage 2
    if (!cjkRawInfo && segments.length > 0) {
      var tailSeg = segments[segments.length - 1];
      if (tailSeg.penDown && !tailSeg.isDot && prevEnd[1] > -3.2 && prevEnd[1] < 2.2) {
        var flickEnd = [prevEnd[0] + 1.85, prevEnd[1] - 2.35];
        var flickCtrl1 = [prevEnd[0] + 0.72, prevEnd[1] - 0.15];
        var flickCtrl2 = [prevEnd[0] + 1.38, prevEnd[1] - 1.25];
        var flickPts = [];
        for (var fs = 0; fs <= 8; fs++) {
          var ft = fs / 8;
          var fmt = 1 - ft;
          flickPts.push([
            fmt * fmt * fmt * prevEnd[0] + 3 * fmt * fmt * ft * flickCtrl1[0] + 3 * fmt * ft * ft * flickCtrl2[0] + ft * ft * ft * flickEnd[0],
            fmt * fmt * fmt * prevEnd[1] + 3 * fmt * fmt * ft * flickCtrl1[1] + 3 * fmt * ft * ft * flickCtrl2[1] + ft * ft * ft * flickEnd[1]
          ]);
        }
        segments.push({
          penDown: true,
          isLigature: true,
          isDot: false,
          basePressure: 0.72,
          points: flickPts
        });
      }
    }

    // 统一按弧长重采样
    var allPoints = [];
    for (var sIdx = 0; sIdx < segments.length; sIdx++) {
      var seg = segments[sIdx];
      var resampled = resampleSegment(seg.points, 0.28, seg.penDown, seg.basePressure, seg.isLigature, seg.isDot);
      for (var pIdx = 0; pIdx < resampled.length; pIdx++) {
        if (pIdx === 0 && allPoints.length > 0) {
          var prevPt0 = allPoints[allPoints.length - 1];
          if (
            prevPt0.penDown === resampled[0].penDown &&
            Boolean(prevPt0.isDot) === Boolean(resampled[0].isDot) &&
            hypot2(prevPt0.x - resampled[0].x, prevPt0.y - resampled[0].y) < 0.08
          ) {
            continue;
          }
        }
        allPoints.push(resampled[pIdx]);
      }
    }

    // 计算联合包围盒
    var minX = Infinity;
    var maxX = -Infinity;
    var minY = Infinity;
    var maxY = -Infinity;
    for (var m = 0; m < allPoints.length; m++) {
      if (!allPoints[m].penDown) continue;
      if (allPoints[m].x < minX) minX = allPoints[m].x;
      if (allPoints[m].x > maxX) maxX = allPoints[m].x;
      if (allPoints[m].y < minY) minY = allPoints[m].y;
      if (allPoints[m].y > maxY) maxY = allPoints[m].y;
    }

    if (cjkRawInfo) {
      maxX = Math.max(maxX, cjkRawInfo.startRawX + cjkRawInfo.rawWidth);
      minY = Math.min(minY, -19.5);
      maxY = Math.max(maxY, 1.5);
    }

    var rawWidth = Math.max(10, maxX - minX);
    var rawHeight = Math.max(10, maxY - minY);
    var maxWidthRatio = cleanNick ? 0.66 : 0.50;
    var targetWidth = canvasWidth * maxWidthRatio;
    var targetHeight = canvasHeight * 0.34;
    var scale = Math.min(targetWidth / rawWidth, targetHeight / rawHeight);

    var centerX = (minX + maxX) * 0.5;
    var centerY = (minY + maxY) * 0.5;
    var canvasCenterX = canvasWidth * 0.5;
    var canvasCenterY = canvasHeight * 0.51;

    for (var j = 0; j < allPoints.length; j++) {
      allPoints[j].x = canvasCenterX + (allPoints[j].x - centerX) * scale;
      allPoints[j].y = canvasCenterY + (allPoints[j].y - centerY) * scale;
    }

    // 计算切线、曲率自适应动力学权重与真实书法笔压
    var totalArc = 0;
    var totalWeightedDuration = 0;

    for (var n = 0; n < allPoints.length; n++) {
      var prevPt = allPoints[Math.max(0, n - 1)];
      var nextPt = allPoints[Math.min(allPoints.length - 1, n + 1)];
      var curPt = allPoints[n];

      var dx = nextPt.x - prevPt.x;
      var dy = nextPt.y - prevPt.y;
      var len = hypot2(dx, dy) || 1;
      curPt.tangentX = dx / len;
      curPt.tangentY = dy / len;

      if (curPt.isDot) {
        curPt.pressure = 1.06;
      } else if (curPt.isLigature) {
        curPt.pressure = 0.72;
      } else {
        // 下行落笔饱满(最高 ~1.24)，上行提笔轻盈(最低 ~0.76)
        var dirFactor = curPt.tangentY > 0 ? 1 + 0.24 * curPt.tangentY : 1 + 0.18 * curPt.tangentY;
        curPt.pressure = Math.max(0.66, Math.min(1.28, curPt.basePressure * dirFactor));
      }

      if (n > 0) {
        var stepDist = hypot2(curPt.x - allPoints[n - 1].x, curPt.y - allPoints[n - 1].y);
        totalArc += stepDist;
        var dot = clampDot(
          allPoints[n - 1].tangentX * curPt.tangentX + allPoints[n - 1].tangentY * curPt.tangentY
        );
        var curvature = Math.acos(dot);
        var speedWeight = (curPt.penDown ? 1.0 : 0.26) * (1.0 + 0.72 * Math.min(1.2, curvature * 2.2));
        totalWeightedDuration += stepDist * speedWeight;
        // 急剧折返尖角（例如 W/N/M 180° 折返处）适度收细，让丝带转向干净利落不臃肿
        if (curPt.penDown && !curPt.isDot && curvature > 0.42) {
          var pinch = Math.max(0.70, 1.0 - (curvature - 0.42) * 0.28);
          curPt.pressure *= pinch;
        }
      }
      curPt.s = totalArc;
      curPt.wTime = totalWeightedDuration;
    }

    // 提取连续落笔段（注意：圆点 isDot 单独成段，不与主干粘连）
    var strokes = [];
    var curStrokeStart = -1;
    var curIsDot = false;
    var strokeMinX = Infinity;
    var strokeMaxX = -Infinity;

    for (var s = 0; s < allPoints.length; s++) {
      var ptS = allPoints[s];
      if (ptS.penDown) {
        if (ptS.x < strokeMinX) strokeMinX = ptS.x;
        if (ptS.x > strokeMaxX) strokeMaxX = ptS.x;
        if (curStrokeStart === -1) {
          curStrokeStart = s;
          curIsDot = Boolean(ptS.isDot);
        } else if (Boolean(ptS.isDot) !== curIsDot) {
          if (s - 1 > curStrokeStart) {
            strokes.push({ startIdx: curStrokeStart, endIdx: s - 1, isDot: curIsDot });
          }
          curStrokeStart = s;
          curIsDot = Boolean(ptS.isDot);
        }
      } else if (curStrokeStart !== -1) {
        if (s - 1 > curStrokeStart) {
          strokes.push({ startIdx: curStrokeStart, endIdx: s - 1, isDot: curIsDot });
        }
        curStrokeStart = -1;
      }
    }
    if (curStrokeStart !== -1 && allPoints.length - 1 > curStrokeStart) {
      strokes.push({ startIdx: curStrokeStart, endIdx: allPoints.length - 1, isDot: curIsDot });
    }

    // 对每段非圆点落笔做 5 点滑动平均平滑切线与笔压，并在起止 7% 处做起收锋渐细
    for (var st = 0; st < strokes.length; st++) {
      if (strokes[st].isDot) continue;
      var aIdx = strokes[st].startIdx;
      var bIdx = strokes[st].endIdx;
      var span = bIdx - aIdx;
      var smoothedP = new Array(span + 1);
      var smoothedTx = new Array(span + 1);
      var smoothedTy = new Array(span + 1);

      for (var k = 0; k <= span; k++) {
        var sumP = 0;
        var sumTx = 0;
        var sumTy = 0;
        var cnt = 0;
        for (var off = -2; off <= 2; off++) {
          var idx = aIdx + Math.max(0, Math.min(span, k + off));
          sumP += allPoints[idx].pressure;
          sumTx += allPoints[idx].tangentX;
          sumTy += allPoints[idx].tangentY;
          cnt++;
        }
        var uSeg = span > 0 ? k / span : 0.5;
        var edgeTaper = 1.0;
        if (uSeg < 0.07) {
          var fIn = uSeg / 0.07;
          edgeTaper = 0.52 + 0.48 * fIn * fIn * (3 - 2 * fIn);
        } else if (uSeg > 0.93) {
          var fOut = (1 - uSeg) / 0.07;
          edgeTaper = 0.52 + 0.48 * fOut * fOut * (3 - 2 * fOut);
        }
        smoothedP[k] = (sumP / cnt) * edgeTaper;
        var tNormLen = hypot2(sumTx, sumTy) || 1;
        smoothedTx[k] = sumTx / tNormLen;
        smoothedTy[k] = sumTy / tNormLen;
      }

      for (var mIdx = 0; mIdx <= span; mIdx++) {
        allPoints[aIdx + mIdx].pressure = smoothedP[mIdx];
        allPoints[aIdx + mIdx].tangentX = smoothedTx[mIdx];
        allPoints[aIdx + mIdx].tangentY = smoothedTy[mIdx];
      }
    }

    var cjkRatio = cjkRawInfo
      ? Math.min(0.42, Math.max(0.24, cjkRawInfo.text.length * 0.11))
      : 0;
    var enShare = 1 - cjkRatio;

    for (var r = 0; r < allPoints.length; r++) {
      allPoints[r].sNorm = totalArc > 0 ? allPoints[r].s / totalArc : 0;
      allPoints[r].tNorm =
        totalWeightedDuration > 0 ? (allPoints[r].wTime / totalWeightedDuration) * enShare : 0;
    }

    var cjkPart = null;
    var endPoint;

    if (cjkRawInfo) {
      var cjkX = canvasCenterX + (cjkRawInfo.startRawX - centerX) * scale;
      var cjkBaselineY = canvasCenterY + (0.0 - centerY) * scale;
      var fontSize = Math.max(24, scale * 18.2);
      var cjkPixelWidth = cjkRawInfo.rawWidth * scale;

      cjkPart = {
        text: cjkRawInfo.text,
        x: cjkX,
        baselineY: cjkBaselineY,
        fontSize: fontSize,
        width: cjkPixelWidth,
        startTNorm: enShare,
        endTNorm: 1.0
      };
      endPoint = {
        x: cjkX + cjkPixelWidth * 0.98,
        y: cjkBaselineY - fontSize * 0.36
      };
    } else {
      var lastPt = allPoints[allPoints.length - 1];
      endPoint = { x: lastPt.x, y: lastPt.y };
    }

    var endTangent = { x: 0.78, y: -0.625 };
    var tLen = hypot2(endTangent.x, endTangent.y);
    endTangent.x /= tLen;
    endTangent.y /= tLen;

    return {
      nickname: cleanNick,
      points: allPoints,
      strokes: strokes,
      bounds: {
        minX: isFinite(strokeMinX) ? strokeMinX : canvasWidth * 0.2,
        maxX: isFinite(strokeMaxX) ? strokeMaxX : canvasWidth * 0.8
      },
      cjkPart: cjkPart,
      totalArc: totalArc,
      scale: scale,
      capHeightPx: 20.0 * scale,
      endPoint: endPoint,
      endTangent: endTangent
    };
  }

  ns.CursivePath = {
    buildGreetingPath: buildGreetingPath
  };
})(window);
