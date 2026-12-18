/* Shared Interactive Visual Animation Engine for Engineering Math */
(function (global) {
  const NS = "http://www.w3.org/2000/svg";

  /* 0-Base Freshman Glossary: assumes only determinants, matrix multiply & basic calculus */
  const BEGINNER_GLOSSARY = [
    { id: "sigdig", term: "有效数字与舍入", cat: "引论",
      plain: "从左往右第一个非零数字起数够 n 位，第 n+1 位四舍五入。",
      intuition: "比如 0.00314159 取 5 位有效数字是 0.0031416（前面的 0 不算数，只起定位作用）。",
      formula: "绝对误差限 ≤ 0.5 × 10^(m−n+1)" },
    { id: "stability", term: "数值稳定性", cat: "引论",
      plain: "算的时候小数点末尾总会有一点点舍入误差；如果后续步骤把它越放越大，算法就“不稳定”。",
      intuition: "正向递推每步乘 5，微尘会滚成雪崩；倒过来每步除以 5，再大的误差也会被压没。",
      formula: "误差传播因子 |q| < 1 稳定，|q| > 1 爆炸" },
    { id: "norm", term: "矩阵范数 ‖A‖₁ / ‖A‖∞ / ‖A‖₂", cat: "线代基础",
      plain: "给整个矩阵量一个“块头大小”（非负数），就像向量的长度一样。",
      intuition: "1-范数是“最胖的一列”（每列取绝对值相加取最大）；∞-范数是“最胖的一行”（每行取绝对值相加取最大）。",
      formula: "‖A‖₁ = max 列绝对值和，‖A‖∞ = max 行绝对值和" },
    { id: "eig", term: "特征值 λ 与谱半径 ρ(A)", cat: "线代基础",
      plain: "矩阵乘在某个特殊方向向量上只拉伸不转弯，拉伸倍数就是特征值 λ；谱半径就是所有 |λ| 里最大的那个。",
      intuition: "大一求特征值只靠你会算的行列式：把对角线减 λ 后令行列式 det(A − λI) = 0 解方程！",
      formula: "det(A − λI) = 0；ρ(A) = max |λᵢ|；对称阵 ‖A‖₂ = ρ(A)" },
    { id: "minor", term: "顺序主子式 Δₖ", cat: "线代基础",
      plain: "从矩阵左上角切出 1×1、2×2、3×3 小方块，分别算它们的行列式！",
      intuition: "名字听起来吓人，其实全是你大一早就学过的行列式：Δ₁=a₁₁，Δ₂=左上角 2×2 行列式，Δ₃=整个 3×3 行列式。",
      formula: "Δ₁ = a₁₁，Δ₂ = |a₁₁ a₁₂; a₂₁ a₂₂|，…" },
    { id: "spd", term: "对称正定矩阵", cat: "线代基础",
      plain: "沿主对角线照镜子完全对称（Aᵀ=A），且特征值全为正数的“极品好矩阵”。",
      intuition: "几何上像一个开口向上的圆碗，一定有唯一最低点。判断它最省事的办法：所有顺序主子式 Δₖ > 0！",
      formula: "A = Aᵀ 且 Δ₁, Δ₂, …, Δₙ > 0（Sylvester 准则）" },
    { id: "lu", term: "LU / Cholesky / 追赶法", cat: "直接法",
      plain: "把方程组矩阵 A 拆成“下三角 L × 上三角 U”，拆完后从上往下、再从下往上一次只解一个未知数。",
      intuition: "解普通方程组像解一团乱麻，解三角方程组像剥洋葱。对称正定用 Cholesky (L Lᵀ)，三对角用追赶法，算得飞快！",
      formula: "Ax = b ⇒ Ly = b（前代）→ Ux = y（回代）" },
    { id: "cond", term: "条件数 Cond(A)", cat: "直接法",
      plain: "衡量方程组有多“玻璃心”：右边数据抖动 1%，解最多会抖动 Cond(A) × 1%。",
      intuition: "条件数接近 1 很稳（良态）；条件数上千上万就是病态矩阵，手算稍微四舍五入解就面目全非。",
      formula: "Cond(A) = ‖A‖·‖A⁻¹‖；对称正定 Cond₂(A) = λ_max / λ_min" },
    { id: "iter", term: "迭代法与收敛判定 ρ(B)<1", cat: "迭代法",
      plain: "先随便猜一个解 x⁽⁰⁾，反复代进公式更新，让它一轮轮逼近真解。",
      intuition: "Jacobi 整轮都用旧值；Gauss-Seidel 刚算出新值立刻用。每轮误差约乘以谱半径 ρ(B)，只有 ρ(B) < 1 才会越缩越小！",
      formula: "x⁽ᵏ⁺¹⁾ = Bx⁽ᵏ⁾ + g 收敛 ⇔ ρ(B) < 1" },
    { id: "sor", term: "SOR 超松弛因子 ω", cat: "迭代法",
      plain: "在 Gauss-Seidel 刚迈出的步子上再乘一个“油门系数” ω，走得更快。",
      intuition: "ω = 1 就是普通 GS；1 < ω < 2 叫超松弛（顺风多迈一点），但 ω ≥ 2 一定会步子太大扯着裆（必发散）。",
      formula: "x_new = (1−ω)x_old + ω·x_GS，收敛必有 0 < ω < 2" },
    { id: "cg", term: "共轭梯度法 CG（A-共轭）", cat: "迭代法",
      plain: "把解对称正定方程组 Ax=b 转化成“找碗底最低点”，每次挑互不打架的方向下山。",
      intuition: "普通最速下降容易走“之”字形锯齿，CG 选的搜索方向满足 pᵢᵀ A pⱼ = 0，n 维空间最多 n 步必精准踩中谷底！",
      formula: "2 阶对称正定方程组，CG 只需 2 步得精确解" },
    { id: "fixedpt", term: "不动点与压缩映射", cat: "非线性求根",
      plain: "把 f(x)=0 改写成 x = φ(x)，求曲线 y = φ(x) 和直线 y = x 的交点。",
      intuition: "如果斜率处处满足 |φ'(x)| ≤ q < 1，就像复印机每次把偏差缩小到 q 倍，随便从哪出发都会被吸进唯一交点！",
      formula: "|φ'(x)| ≤ q < 1 ⇒ 误差界 ≤ q/(1−q) · |xₖ − xₖ₋₁|" },
    { id: "newton", term: "Newton 法 / 割线法 / 收敛阶", cat: "非线性求根",
      plain: "Newton 法在当前点画切线，切线撞到 x 轴的位置就是下一步；割线法用两点连线代替切线（免求导）。",
      intuition: "线性收敛每步多准 1 位小数；二阶收敛（Newton 法）每步准确位数直接翻倍（1→2→4→8 位）！遇到 m 重根乘上 m 就能恢复二阶。",
      formula: "Newton：xₖ₊₁ = xₖ − f(xₖ)/f'(xₖ)；重根乘 m" },
    { id: "steffensen", term: "Aitken Δ² 与 Steffensen 加速", cat: "非线性求根",
      plain: "发现普通迭代像等比数列一样慢慢靠近，直接拿连续 3 个点推算出极限位置，一步跳过去！",
      intuition: "不用求导就能把慢吞吞的一阶迭代直接加速成二阶收敛，相当于“免费版 Newton 法”。",
      formula: "xₖ₊₁ = xₖ − (yₖ−xₖ)² / (zₖ − 2yₖ + xₖ)" },
    { id: "orth", term: "正交矩阵 / Householder / Givens", cat: "特征值与QR",
      plain: "正交矩阵 Q 满足 QᵀQ = I，乘在向量上只旋转或照镜子，绝不改变向量长度和夹角。",
      intuition: "Householder 像架一面镜子把整列下面全拍成 0；Givens 像拧旋钮只转两行把单个元素转成 0，两者都极其稳定！",
      formula: "QᵀQ = I ⇒ ‖Qx‖₂ = ‖x‖₂（保长保角）" },
    { id: "hessqr", term: "上 Hessenberg 与 QR 分解", cat: "特征值与QR",
      plain: "上 Hessenberg 是“几乎上三角”（只在主对角线下方多留一条次对角线）；QR 分解把 A 拆成正交阵 Q × 上三角 R。",
      intuition: "左乘 Q 右乘 Qᵀ 叫正交相似变换，矩阵变稀疏但特征值纹丝不动！Gram-Schmidt 就是把各列减去投影“掰垂直”再除以长度。",
      formula: "B = QAQᵀ 特征值不变；A = QR（Q 列标准正交）" },
    { id: "power", term: "归一化幂法与 Gershgorin 圆盘", cat: "特征值与QR",
      plain: "幂法反复拿 A 乘向量，最大特征值对应的方向会脱颖而出；圆盘定理不用解方程就能在复平面画圈圈住特征值。",
      intuition: "每次乘完 A 除以最大分量（归一化）防止数字溢出；每行对角元当圆心、行外绝对值和当半径画圆，孤立的 1 个圆盘里必有 1 个实特征值！",
      formula: "Dᵢ = { z : |z − aᵢᵢ| ≤ ∑_{j≠i} |aᵢⱼ| }" },
    { id: "interp", term: "Lagrange / 均差 / Newton 插值", cat: "插值与样条",
      plain: "给你几个数据点，找一条次数尽量低的多项式曲线“严丝合缝穿过每一个点”。",
      intuition: "Lagrange 像搭积木（每个基函数在自己点为 1、别人点为 0）；均差就是“斜率、斜率的斜率……”，填完三角表直接抄第一行！",
      formula: "f[xᵢ,…,xᵢ₊ₖ] = (后差 − 前差) / (xᵢ₊ₖ − xᵢ)" },
    { id: "hermite", term: "Hermite 插值", cat: "插值与样条",
      plain: "要求更严格的插值：曲线不仅要穿过给定的点，连每个点处的“切线斜率（导数值）”也要完全一致！",
      intuition: "n 个点加上导数条件共有几个独立方程，就对应几次多项式（比如 2 个点给函数值+导数值共 4 条件 ⇒ 3 次多项式）。",
      formula: "p(xᵢ) = yᵢ 且 p'(xᵢ) = yᵢ'" },
    { id: "spline", term: "自然三次样条与三弯矩 Mⱼ", cat: "插值与样条",
      plain: "高次多项式在区间两端会疯狂甩尾，所以改成“每段相邻点用一根三次曲线平滑接起来”。",
      intuition: "接口处要求高度、斜率、弯曲程度（二阶导 Mⱼ）全部相等；两端放松不掰弯（M₀ = Mₙ = 0）就叫自然样条，解一个三对角方程即可！",
      formula: "Mⱼ = S''(xⱼ)，自然边界 M₀ = Mₙ = 0" },
    { id: "approx", term: "函数内积、法方程与最小二乘", cat: "逼近与拟合",
      plain: "数据有误差或函数太复杂时，不再强求穿过每个点，只求“总误差的平方和（或平方积分）最小”。",
      intuition: "把大一学过的向量点积 ∑aᵢbᵢ 换成定积分 ∫f(x)g(x)dx 就是函数内积；对未知系数求偏导等于 0，就得到线性“法方程组”！",
      formula: "连续 (f,g)=∫f(x)g(x)dx；离散 最小化 ∑(yᵢ−ŷᵢ)²" },
    { id: "linearize", term: "非线性模型对数线性化", cat: "逼近与拟合",
      plain: "遇到弯弯的指数模型 y = c e^{ax}，两边同时取自然对数 ln，瞬间变成直线 z = b + ax！",
      intuition: "拉直后就能直接套 2×2 直线最小二乘法方程组。算完千万别忘了把截距 b 还原成 c = eᵇ！",
      formula: "ln y = ln c + ax（令 z = ln y, b = ln c，最后 c = eᵇ）" },
    { id: "algdeg", term: "求积公式与代数精度", cat: "数值积分",
      plain: "用几个点的函数值加权平均来近似定积分；如果对 1, x, …, xᵐ 都一分不差、到 xᵐ⁺¹ 才出错，代数精度就是 m。",
      intuition: "待定系数法就像配药方：有几个未知权重，就先让公式对 1, x, x²… 精确成立，解完再往后试到不等为止！",
      formula: "R(f) = 精确积分 − 近似公式；R(xᵏ)=0 (k≤m), R(xᵐ⁺¹)≠0" },
    { id: "compint", term: "复合求积与误差界 M₂ / M₄", cat: "数值积分",
      plain: "把整个积分区间切成 n 小段，每段用梯形或 Simpson 再拼起来；步长 h 越小越准。",
      intuition: "梯形误差按 h² 缩小，Simpson 按 h⁴ 缩小（快得多！）。把高阶导数换成区间最大值 M₂, M₄，就能反推出最少要切多少份。",
      formula: "|R_T| ≤ (b−a)h²M₂/12；|R_S| ≤ (b−a)h⁴M₄/2880" },
    { id: "gaussint", term: "带权正交多项式与 Gauss 求积", cat: "数值积分",
      plain: "不固定等距取点，而是把取点位置也当成自由度精心挑选，让 n 个点冲出 2n−1 次超高代数精度！",
      intuition: "最佳取点位置正好是带权正交多项式 ωₙ(x) 的根。Gauss-Legendre 是在 [-1,1] 上算好的现成节点，用前只需线性换元别漏乘 (b−a)/2。",
      formula: "n 点 Gauss 精度 = 2n−1；换元 dx = ((b−a)/2)dt" },
    { id: "romberg", term: "Romberg 外推求积", cat: "数值积分",
      plain: "把步长 h 和步长 h/2 算出的两个粗略梯形结果按比例组合，把主误差项直接抵消掉！",
      intuition: "不用大改算法，只要填一张三角表，第一列是梯形，往右一列 (4下−上)/3 就变 Simpson，再往右 (16下−上)/15 精度暴涨！",
      formula: "T(j,k) = [4ᵏ T(j,k−1) − T(j−1,k−1)] / (4ᵏ − 1)" },
    { id: "ode", term: "ODE 显式 / 隐式与预估-校正", cat: "微分方程",
      plain: "已知起点和每处斜率 y'=f(x,y)，一小步一小步往前画折线逼近整条曲线。",
      intuition: "显式 Euler 只看脚下斜率（1 阶，容易跑偏）；改进 Euler 先探一步看前方斜率，取左右斜率平均再走（2 阶，准几十倍！）。",
      formula: "Euler：yₙ₊₁=yₙ+hfₙ；改进 Euler：yₙ₊₁=yₙ+(h/2)(fₙ+f̄ₙ₊₁)" }
  ];

  const GLOSSARY_BY_ID = Object.fromEntries(BEGINNER_GLOSSARY.map(g => [g.id, g]));

  /* Per-problem plain-Chinese 10-second onboarding for freshmen (all 45 problems) */
  const PROB_PREREQS = {
    // Ch0 线代前置
    "la-mul":  { goal: "只用初中乘加：矩阵相乘 = 左行 × 右列对应相乘再相加；转置就是把行列互换", terms: ["norm", "spd"] },
    "la-tri":  { goal: "下三角从上往下剥洋葱（前代），上三角从下往上倒推（回代），外加 2×2 逆矩阵口诀", terms: ["lu", "cond"] },
    "la-eig":  { goal: "只用大一会算的 2×2 行列式！把主对角线减 λ，令 det(A−λI)=0 就能解出特征值与谱半径", terms: ["eig"] },
    "la-orth": { goal: "高维勾股定理算长度，点积为 0 就是垂直正交，减掉投影把歪斜向量“掰直”", terms: ["orth", "hessqr"] },
    "la-spd":  { goal: "两步判对称正定：先看关于主对角线对称，再切左上角 1×1、2×2、3×3 行列式全 > 0", terms: ["spd", "minor"] },
    "p37-13": { goal: "给 3×3 矩阵量“大小”（1/∞/2 范数）并求最大特征值模长", terms: ["norm", "eig"] },
    "p37-19": { goal: "只用你会算的左上角 1/2/3 阶行列式，判断矩阵是不是“对称正定”", terms: ["minor", "spd"] },
    "p62-2":  { goal: "带“每步留 5 位有效数字”和“挑大数换行”的解方程组消元法", terms: ["sigdig", "lu"] },
    "p62-3":  { goal: "把矩阵拆成下三角 L × 上三角 U，让解方程像剥洋葱一样简单", terms: ["lu"] },
    "p63-6":  { goal: "对称正定矩阵的偷懒分解法：拆成 L × Lᵀ，工作量直接省一半", terms: ["spd", "lu"] },
    "p63-10": { goal: "只有主对角线和紧邻两斜线有数的 7 阶方程组，一条链递推秒解", terms: ["lu"] },
    "p64-11": { goal: "算方程组的“玻璃心指数”——右端微调会让解抖多大", terms: ["norm", "cond", "eig"] },
    "p89-2":  { goal: "从猜一个初值开始，对比“全用旧值”和“现算现用”谁逼近更快", terms: ["iter"] },
    "p90-3":  { goal: "用特征值模长判断：为什么有些方程组越算越跑偏（发散）", terms: ["iter", "eig"] },
    "p90-4":  { goal: "含参数 2×2 方程组，看参数取多大才收敛、GS 比 Jacobi 快几倍", terms: ["iter", "eig"] },
    "p90-6":  { goal: "三阶三对角方程组求收敛参数范围，顺便验证 ρ(GS) = ρ(J)²", terms: ["iter", "eig"] },
    "p90-8":  { goal: "给 Gauss-Seidel 踩“油门” ω，直接套公式选最快的最优 ω_b", terms: ["sor", "spd"] },
    "p91-12": { goal: "把解 2×2 对称正定方程组变成找碗底，2 步不偏不倚直达精确解", terms: ["cg", "spd"] },
    "p115-4": { goal: "画图数清方程有几个根，改写成能“越算越近”的迭代式并控误差", terms: ["fixedpt"] },
    "p115-6": { goal: "用阶梯/蛛网图直观看到：只要斜率绝对值小于 1，去哪都能被吸向根", terms: ["fixedpt"] },
    "p115-8": { goal: "在曲线上画切线找和 x 轴交点，感受位数翻倍的闪电收敛", terms: ["newton"] },
    "p115-9": { goal: "不想求导？拿最近两点连直线（割线）代替切线照样快速找根", terms: ["newton"] },
    "p116-11":{ goal: "二重根会让普通 Newton 变慢，步长乘上重数 2 立刻满血复活", terms: ["newton"] },
    "p148-3": { goal: "用不改长度的“照镜子(Householder)”和“转旋钮(Givens)”把向量后面清零", terms: ["orth"] },
    "p149-5": { goal: "左右夹击做正交变换，把矩阵左下角清零，同时保住特征值不变", terms: ["orth", "hessqr"] },
    "p149-6": { goal: "把歪斜的三列向量依次减去投影“掰垂直”，拆出 A = QR", terms: ["orth", "hessqr"] },
    "p149-7": { goal: "反复用矩阵乘向量并除以最大数，不用解三次方程也能逼出主特征值", terms: ["eig", "power"] },
    "p188-3": { goal: "穿点画多项式估算未知点的值，并把“公式误差+查表四舍五入”全算清", terms: ["interp", "sigdig"] },
    "p188-7": { goal: "一层层算斜率（均差表），抄第一行就能写出穿过所有点的多项式", terms: ["interp"] },
    "p189-9": { goal: "两点定三次曲线：不仅穿过两头，连两头的切线斜率也严丝合缝", terms: ["hermite"] },
    "p189-10":{ goal: "利用零点条件直接因式分解设多项式，两行方程秒杀 Hermite 题", terms: ["hermite"] },
    "p189-14":{ goal: "把 3 段三次小曲线丝滑拼接，解出接口弯曲度 M₁, M₂ 写出分段公式", terms: ["spline"] },
    "p223-6": { goal: "用一条直线去最贴近曲线 eˣ，算 5 个定积分内积解出最佳直线", terms: ["approx"] },
    "p223-9": { goal: "给 8 个带噪声的散点配一条“总体距离最近”的直线", terms: ["approx"] },
    "p223-10":{ goal: "给弯曲的指数曲线 y=ceᵃˣ 两边取 ln 拉直拟合，最后别忘还原 c=eᵇ", terms: ["approx", "linearize"] },
    "p274-3": { goal: "配出 3 个点的最佳积分权重（Simpson），并测试它最高对几次多项式全准", terms: ["algdeg"] },
    "p274-4": { goal: "带一阶导数项的积分公式配系数，再代入 x³ 一招反解余项常数 k", terms: ["algdeg"] },
    "p274-6": { goal: "同样要 10⁻⁵ 精度，算清梯形要切 92 份而 Simpson 只要切 3 份", terms: ["compint"] },
    "p274-9": { goal: "带奇异权重 1/√x 时，通过正交多项式挑出 2 个神仙取点拿 3 次精度", terms: ["gaussint", "algdeg"] },
    "p274-10":{ goal: "把 [0,1] 换元到 [-1,1] 套现成两点 Gauss 公式，仅算 2 个点误差不到 1%", terms: ["gaussint"] },
    "ch1-stab":{ goal: "同一个积分递推公式，为什么顺着算会炸、倒着算却稳如泰山", terms: ["stability", "sigdig"] },
    "ch4-steffensen":{ goal: "把慢吞吞的不动点迭代用三点 Δ² 加速，免求导 2 步直达 6 位精确根", terms: ["fixedpt", "steffensen"] },
    "ch5-gershgorin":{ goal: "不解特征方程，只按行画 3 个圆盘就能框住特征值并锁定实根区间", terms: ["eig", "power"] },
    "ch8-romberg":{ goal: "把粗细两版梯形积分按 (4ᵏ下−上)/(4ᵏ−1) 外推，同一批点精度飙升万倍", terms: ["romberg", "compint"] },
    "ch9-ode-euler":{ goal: "已知斜率方程 y'=f(x,y) 一步步画折线，对比 1 阶 Euler 和 2 阶改进 Euler", terms: ["ode"] }
  };

  function qs(sel, root = document) { return root.querySelector(sel); }
  function qsa(sel, root = document) { return Array.from(root.querySelectorAll(sel)); }

  function splitFiveSig(rawStr) {
    let sig = 0, started = false, cut = -1;
    for (let i = 0; i < rawStr.length; i++) {
      const ch = rawStr[i];
      if (ch >= "0" && ch <= "9") {
        if (!started && ch !== "0") started = true;
        if (started && ++sig === 5) { cut = i + 1; break; }
      }
    }
    if (cut === -1 || cut >= rawStr.length) return null;
    const m = rawStr.slice(cut).match(/^(\.?)(.)(.*)$/);
    if (!m) return null;
    return { kept: rawStr.slice(0, cut) + m[1], sixth: m[2], tail: m[3] };
  }


  /* =====================================================================
     真·零跳步完整手算过程（全书第 0~8 章共 45 讲，每步均含精确数字与算术展开）
     ===================================================================== */
  const DETAILED_STEPS = {
    /* ---------- 第 0 章：大一小白线代前置 (5 讲) ---------- */
    "la-mul": [
      { scene: 0, title: "算第 1 行第 1 格 C₁₁（A 第 1 行 × B 第 1 列）", body: "给定 A = [[1, 2], [3, 4]]，B = [[5, 6], [7, 8]]。\n公式：<code>C₁₁ = a₁₁b₁₁ + a₁₂b₂₁</code>（左挑第 1 行 [1, 2]，右挑第 1 列 [5, 7]ᵀ，对应相乘再相加）\n算术展开：<code>1×5 + 2×7 = 5 + 14 = </code><strong>19</strong>" },
      { scene: 0, title: "算第 1 行第 2 格 C₁₂（A 第 1 行 × B 第 2 列）", body: "公式：<code>C₁₂ = a₁₁b₁₂ + a₁₂b₂₂</code>（左挑第 1 行 [1, 2]，右挑第 2 列 [6, 8]ᵀ）\n算术展开：<code>1×6 + 2×8 = 6 + 16 = </code><strong>22</strong>" },
      { scene: 1, title: "算第 2 行 C₂₁ 与 C₂₂（完整填满乘积 AB）", body: "• <code>C₂₁ = a₂₁b₁₁ + a₂₂b₂₁ = 3×5 + 4×7 = 15 + 28 = </code><strong>43</strong>\n• <code>C₂₂ = a₂₁b₁₂ + a₂₂b₂₂ = 3×6 + 4×8 = 18 + 32 = </code><strong>50</strong>\n拼出乘积：<strong>AB = [[19, 22], [43, 50]]</strong>\n防坑提醒：矩阵乘法一般不满足交换律（BA = [[23, 34], [31, 46]] ≠ AB），左右顺序不能随便互换！" },
      { scene: 2, title: "什么是转置 Aᵀ？（行变列、列变行）", body: "把 A = [[1, 2], [3, 4]] 沿主对角线（1 和 4 不动）翻折：\n• 原第 1 行 [1, 2] 竖过来变成第 1 列 [1, 2]ᵀ\n• 原第 2 行 [3, 4] 竖过来变成第 2 列 [3, 4]ᵀ\n结果：<strong>Aᵀ = [[1, 3], [2, 4]]</strong>（若 Aᵀ = A，则称 A 为对称矩阵；公式 <code>(AB)ᵀ = BᵀAᵀ</code> 要倒序！）" }
    ],
    "la-tri": [
      { scene: 0, title: "下三角 Ly = b：从第 1 行往下逐行“前代”", body: "方程组：<code>1·y₁ = 2</code>；<code>2y₁ + 1·y₂ = 7</code>；<code>−y₁ + 3y₂ + 1·y₃ = 10</code>。\n① 第 1 行只有 y₁：<strong>y₁ = 2</strong>\n② 把 y₁ = 2 代入第 2 行：<code>2×2 + y₂ = 7 ⇒ y₂ = 7 − 4 = </code><strong>3</strong>\n③ 把 y₁ = 2, y₂ = 3 代入第 3 行：<code>−1×2 + 3×3 + y₃ = 10 ⇒ −2 + 9 + y₃ = 10 ⇒ y₃ = 10 − 7 = </code><strong>3</strong>" },
      { scene: 1, title: "上三角 Ux = y：从最底行往上逐行“回代”", body: "方程组：<code>2x₁ + x₂ − x₃ = 2</code>；<code>3x₂ + x₃ = 3</code>；<code>3x₃ = 3</code>。\n① 最底行只有 x₃：<code>x₃ = 3 ÷ 3 = </code><strong>1</strong>\n② 把 x₃ = 1 代入第 2 行：<code>3x₂ + 1 = 3 ⇒ 3x₂ = 2 ⇒ x₂ = </code><strong>2/3</strong>\n③ 把 x₂ = 2/3, x₃ = 1 代入第 1 行：<code>2x₁ + 2/3 − 1 = 2 ⇒ 2x₁ = 2 + 1/3 = 7/3 ⇒ x₁ = </code><strong>7/6</strong>" },
      { scene: 2, title: "2×2 逆矩阵秒算口诀（求条件数必用）", body: "口诀：<code>[[a, b], [c, d]]⁻¹ = [1/(ad − bc)] · [[d, −b], [−c, a]]</code>（主对角互换、副对角变号、整体除以行列式）。\n以 A = [[4, 3], [3, 2]] 为例：\n① 算行列式：<code>det(A) = 4×2 − 3×3 = 8 − 9 = −1</code>\n② 主对角 (4, 2) 互换得 (2, 4)，副对角 (3, 3) 变号得 (−3, −3)，再除以 −1：\n结果：<strong>A⁻¹ = [[−2, 3], [3, −4]]</strong>（验算：4×(−2)+3×3 = 1，4×3+3×(−4) = 0 ✓）" }
    ],
    "la-eig": [
      { scene: 0, title: "列特征方程 det(A − λI) = 0 并展开", body: "给定 A = [[4, 1], [2, 3]]。把主对角线元素各减 λ：\n<code>det [[4−λ, 1], [2, 3−λ]] = (4−λ)(3−λ) − 1×2 = 0</code>\n逐项展开：<code>(12 − 4λ − 3λ + λ²) − 2 = 0</code>\n合并同类项：<strong>λ² − 7λ + 10 = 0</strong>" },
      { scene: 1, title: "因式分解解出全部特征值 λ₁, λ₂", body: "十字相乘找两数之和为 7、之积为 10（即 5 和 2）：\n<code>(λ − 5)(λ − 2) = 0</code> ⇒ <strong>λ₁ = 5，λ₂ = 2</strong>。\n考场 2 秒自检：① 特征值之和 = 5+2 = 7 = 对角线之和 4+3 ✓；② 特征值之积 = 5×2 = 10 = det(A) = 4×3−1×2 ✓" },
      { scene: 2, title: "算谱半径 ρ(A) 并求特征向量验算", body: "① 谱半径 = 所有特征值绝对值的最大值：<strong>ρ(A) = max(|5|, |2|) = 5</strong>。\n② 求 λ₁ = 5 对应的特征向量：代入 <code>(A − 5I)x = 0</code> 得 <code>[[−1, 1], [2, −2]] [x₁, x₂]ᵀ = 0</code> ⇒ <code>−x₁ + x₂ = 0</code> ⇒ 取 <strong>x = [1, 1]ᵀ</strong>。\n③ 代回验算：<code>Ax = [4×1 + 1×1, 2×1 + 3×1]ᵀ = [5, 5]ᵀ = 5·[1, 1]ᵀ</code> ✓" }
    ],
    "la-orth": [
      { scene: 0, title: "高维勾股定理算长度 ‖a₁‖₂ 并单位化", body: "给定 a₁ = [3, 4]ᵀ。\n① 算长度（2-范数）：<code>‖a₁‖₂ = √(3² + 4²) = √(9 + 16) = √25 = </code><strong>5</strong>\n② 每个分量除以长度 5，把长度缩成 1：<strong>q₁ = [3/5, 4/5]ᵀ = [0.6, 0.8]ᵀ</strong>\n自检：<code>‖q₁‖₂ = √(0.6² + 0.8²) = √(0.36 + 0.64) = 1</code> ✓" },
      { scene: 1, title: "算投影并减去影子：把斜向量 a₂“掰直”", body: "给定 a₂ = [1, 2]ᵀ，与 q₁ = [0.6, 0.8]ᵀ 不垂直。\n① 算 a₂ 在 q₁ 上的投影长度（点积）：<code>r₁₂ = q₁ᵀ a₂ = 0.6×1 + 0.8×2 = 0.6 + 1.6 = </code><strong>2.2</strong>\n② 减去投影向量：<code>u₂ = a₂ − 2.2 q₁ = [1 − 2.2×0.6, 2 − 2.2×0.8]ᵀ = [1 − 1.32, 2 − 1.76]ᵀ = </code><strong>[−0.32, 0.24]ᵀ</strong>\n③ 验算垂直（点积为 0）：<code>q₁ᵀ u₂ = 0.6×(−0.32) + 0.8×0.24 = −0.192 + 0.192 = 0</code> ✓\n④ 单位化：<code>‖u₂‖₂ = √((−0.32)² + 0.24²) = √(0.1024 + 0.0576) = √0.16 = 0.4</code> ⇒ <strong>q₂ = u₂ / 0.4 = [−0.8, 0.6]ᵀ</strong>" }
    ],
    "la-spd": [
      { scene: 0, title: "第一步：先肉眼检查是否对称（Aᵀ = A）", body: "给定 A = [[2, −1, 0], [−1, 2, −1], [0, −1, 2]]。\n逐对检查非对角位置：\n• a₁₂ = −1 与 a₂₁ = −1 相等 ✓\n• a₁₃ = 0 与 a₃₁ = 0 相等 ✓\n• a₂₃ = −1 与 a₃₂ = −1 相等 ✓\n结论：<strong>A 是实对称矩阵</strong>（若任意一对不等，直接否定对称正定！）" },
      { scene: 1, title: "第二步：切左上角算 1×1、2×2、3×3 顺序主子式", body: "① 一阶（左上角 1×1）：<code>Δ₁ = 2 > 0</code> ✓\n② 二阶（左上角 2×2）：<code>Δ₂ = 2×2 − (−1)×(−1) = 4 − 1 = 3 > 0</code> ✓\n③ 三阶（整个 3×3，按第 1 行展开）：\n<code>Δ₃ = 2·det[[2,−1],[−1,2]] − (−1)·det[[−1,−1],[0,2]] + 0 = 2×(4 − 1) + 1×(−2 − 0) = 6 − 2 = 4 > 0</code> ✓\n结论：Δ₁, Δ₂, Δ₃ 全严格大于 0 ⇒ <strong>A 对称正定</strong>！" }
    ],

    /* ---------- 第 1 章：线性方程组直接法与范数 (7 题) ---------- */
    "p37-13": [
      { scene: 0, title: "列和范数 ‖A‖₁：每列取绝对值相加取最大", body: "给定 A = [[2, −1, 0], [−1, 2, −1], [0, −1, 2]]。\n• 第 1 列：<code>|2| + |−1| + |0| = 2 + 1 + 0 = 3</code>\n• 第 2 列：<code>|−1| + |2| + |−1| = 1 + 2 + 1 = </code><strong>4</strong>\n• 第 3 列：<code>|0| + |−1| + |2| = 0 + 1 + 2 = 3</code>\n取最大值：<strong>‖A‖₁ = max{3, 4, 3} = 4</strong>（防坑：必须先取绝对值再加！）" },
      { scene: 1, title: "行和范数 ‖A‖∞：每行取绝对值相加取最大", body: "因 A 是对称矩阵，每行绝对值和与对应列完全一致：\n• 第 1 行：|2| + |−1| + |0| = 3\n• 第 2 行：|−1| + |2| + |−1| = <strong>4</strong>\n• 第 3 行：|0| + |−1| + |2| = 3\n取最大值：<strong>‖A‖∞ = max{3, 4, 3} = 4</strong>" },
      { scene: 2, title: "换元 s = λ − 2 巧算 3×3 特征值", body: "写 <code>det(λI − A) = det[[λ−2, 1, 0], [1, λ−2, 1], [0, 1, λ−2]]</code>。\n令 <code>s = λ − 2</code>，行列式变成 <code>det[[s, 1, 0], [1, s, 1], [0, 1, s]]</code>，按第 1 行展开：\n<code>= s·(s² − 1) − 1·(s − 0) + 0 = s³ − 2s = s(s² − 2) = 0</code>\n解得 <code>s = 0, +√2, −√2</code>，还原 <code>λ = 2 + s</code>：\n<strong>λ₁ = 2 + √2 ≈ 3.414，λ₂ = 2，λ₃ = 2 − √2 ≈ 0.586</strong>" },
      { scene: 3, title: "一步出两答：谱半径 ρ(A) 与 2-范数 ‖A‖₂", body: "① 谱半径：<strong>ρ(A) = max{|2+√2|, |2|, |2−√2|} = 2 + √2</strong>。\n② 因为 A 是<strong>实对称矩阵</strong>（AᵀA = A²），直接套对称阵秒杀公式：\n<strong>‖A‖₂ = √ρ(AᵀA) = √ρ(A²) = ρ(A) = 2 + √2</strong>！" }
    ],
    "p37-19": [
      { scene: 0, title: "验对称性 + 一阶顺序主子式 Δ₁", body: "给定 A = [[2, a, −1], [a, 2, 1], [−1, 1, 4]]。\n① 检查对称位置：a₁₂ = a₂₁ = a，a₁₃ = a₃₁ = −1，a₂₃ = a₃₂ = 1 ⇒ <strong>Aᵀ = A（对称 ✓）</strong>。\n② 左上角 1×1：<strong>Δ₁ = 2 > 0</strong>（恒成立，不对 a 产生限制）。" },
      { scene: 1, title: "二阶顺序主子式 Δ₂ > 0", body: "切左上角 2×2 子阵 [[2, a], [a, 2]]：\n<code>Δ₂ = 2×2 − a×a = 4 − a² > 0</code>\n解得 <code>a² < 4</code> ⇒ <strong>−2 < a < 2</strong>" },
      { scene: 2, title: "三阶行列式 Δ₃ > 0（按第 1 行展开 + 因式分解）", body: "按第 1 行展开整个 3×3 行列式：\n<code>Δ₃ = 2·det[[2,1],[1,4]] − a·det[[a,1],[−1,4]] + (−1)·det[[a,2],[−1,1]]</code>\n逐项算 2×2 行列式：\n• <code>2×(8 − 1) = 14</code>\n• <code>−a×(4a − (−1)) = −4a² − a</code>\n• <code>−1×(a − (−2)) = −a − 2</code>\n合并：<code>Δ₃ = 14 − 4a² − a − a − 2 = 12 − 2a − 4a² = 2(6 − a − 2a²) = 2(a + 2)(3 − 2a) > 0</code>\n解二次不等式得：<strong>−2 < a < 3/2</strong>" },
      { scene: 3, title: "取交集并核验端点", body: "取 Δ₂ 与 Δ₃ 的公共交集：<code>(−2, 2) ∩ (−2, 3/2)</code> = <strong>−2 < a < 3/2</strong>。\n端点核验：当 a = −2 或 a = 3/2 时 Δ₃ = 0（非严格正定），所以必须是严格开区间！" }
    ],
    "p62-2": [
      { scene: 0, title: "第 1 列选主元并换行（全程保留 5 位有效数字）", body: "原始增广矩阵：\nE₁: [2.51, 1.48, 4.53 | 0.05]；E₂: [1.48, 0.93, −1.30 | 1.03]；E₃: [2.68, 3.04, −1.48 | −0.53]。\n比较第 1 列绝对值：|2.68| > |2.51| > |1.48|，把 <strong>E₃ 与 E₁ 整行互换</strong>（常数项 −0.53 也一起换到第 1 行）！" },
      { scene: 1, title: "算乘子 l₂₁ 并逐格更新第 2 行（5 位有效数字）", body: "主元行（新 E₁）：[2.68, 3.04, −1.48 | −0.53]。\n① 算乘子：<code>l₂₁ = 1.48 ÷ 2.68 = 0.5522388… ≈ </code><strong>0.55224</strong>\n② 第 2 行逐格减 l₂₁ × 新 E₁（每次乘完先舍入 5 位有效数字再减）：\n• a₂₂ = <code>0.93 − 0.55224×3.04 = 0.93 − 1.6788 = </code><strong>−0.74880</strong>\n• a₂₃ = <code>−1.30 − 0.55224×(−1.48) = −1.30 + 0.81732 = </code><strong>−0.48268</strong>\n• b₂ = <code>1.03 − 0.55224×(−0.53) = 1.03 + 0.29269 = </code><strong>1.3227</strong>" },
      { scene: 2, title: "算乘子 l₃₁ 并逐格更新第 3 行", body: "① 算乘子：<code>l₃₁ = 2.51 ÷ 2.68 = 0.936567… ≈ </code><strong>0.93657</strong>\n② 第 3 行逐格减 l₃₁ × 新 E₁：\n• a₃₂ = <code>1.48 − 0.93657×3.04 = 1.48 − 2.8472 = </code><strong>−1.3672</strong>\n• a₃₃ = <code>4.53 − 0.93657×(−1.48) = 4.53 + 1.3861 = </code><strong>5.9161</strong>\n• b₃ = <code>0.05 − 0.93657×(−0.53) = 0.05 + 0.49638 = </code><strong>0.54638</strong>" },
      { scene: 3, title: "第 2 列选主元（换 E₂ ↔ E₃）并消去第 3 行第 2 列", body: "① 比较第 2 列主元：|−1.3672| > |−0.74880| ⇒ <strong>交换 E₂ ↔ E₃</strong>！\n② 算乘子：<code>l₃₂ = (−0.74880) ÷ (−1.3672) ≈ </code><strong>0.54769</strong>\n③ 更新第 3 行：\n• a₃₃ = <code>−0.48268 − 0.54769×5.9161 = −0.48268 − 3.2402 = </code><strong>−3.7229</strong>\n• b₃ = <code>1.3227 − 0.54769×0.54638 = 1.3227 − 0.29925 = </code><strong>1.0235</strong>" },
      { scene: 4, title: "从底向上回代求 x₃, x₂, x₁", body: "① 第 3 行：<code>x₃ = 1.0235 ÷ (−3.7229) ≈ </code><strong>−0.27492</strong>\n② 第 2 行：<code>−1.3672 x₂ + 5.9161×(−0.27492) = 0.54638</code>\n   先算 <code>5.9161×(−0.27492) ≈ −1.6265</code>，移项得 <code>0.54638 + 1.6265 = 2.1729</code>\n   <code>x₂ = 2.1729 ÷ (−1.3672) ≈ </code><strong>−1.5893</strong>\n③ 第 1 行：<code>2.68 x₁ + 3.04×(−1.5893) + (−1.48)×(−0.27492) = −0.53</code>\n   先算 <code>−4.8315 + 0.40688 = −4.4246</code>，移项得 <code>−0.53 + 4.4246 = 3.8946</code>\n   <code>x₁ = 3.8946 ÷ 2.68 ≈ </code><strong>1.4532</strong>" }
    ],
    "p62-3": [
      { scene: 0, title: "Doolittle 第 1 轮：抄 U 第 1 行，除 6 得 L 第 1 列", body: "给定 A = [[6,2,1,−1],[2,4,1,0],[1,1,4,−1],[−1,0,−1,3]]，b = [6, 1, 5, −5]ᵀ。\n规定 L 主对角全为 1。\n• U 第 1 行直接抄 A 第 1 行：<strong>u₁ = [6, 2, 1, −1]</strong>\n• L 第 1 列用 A 第 1 列除以 u₁₁ = 6：<code>l₂₁ = 2/6 = 1/3</code>，<code>l₃₁ = 1/6</code>，<code>l₄₁ = −1/6</code>" },
      { scene: 1, title: "第 2 轮：算 U 第 2 行与 L 第 2 列（全部保留精确分数）", body: "• U 第 2 行（<code>a₂ⱼ − l₂₁ u₁ⱼ</code>）：\n  <code>u₂₂ = 4 − (1/3)×2 = 10/3</code>；<code>u₂₃ = 1 − (1/3)×1 = 2/3</code>；<code>u₂₄ = 0 − (1/3)×(−1) = 1/3</code>\n• L 第 2 列（<code>(aᵢ₂ − lᵢ₁ u₁₂) ÷ u₂₂</code>）：\n  <code>l₃₂ = [1 − (1/6)×2] ÷ (10/3) = (2/3) × (3/10) = </code><strong>1/5</strong>\n  <code>l₄₂ = [0 − (−1/6)×2] ÷ (10/3) = (1/3) × (3/10) = </code><strong>1/10</strong>" },
      { scene: 2, title: "第 3、4 轮：算 u₃₃, u₃₄, l₄₃ 与右下角 u₄₄", body: "• <code>u₃₃ = 4 − (1/6)×1 − (1/5)×(2/3) = 4 − 1/6 − 2/15 = (120−5−4)/30 = </code><strong>37/10</strong>\n• <code>u₃₄ = −1 − (1/6)×(−1) − (1/5)×(1/3) = −1 + 1/6 − 1/15 = </code><strong>−9/10</strong>\n• <code>l₄₃ = [−1 − (−1/6)×1 − (1/10)×(2/3)] ÷ (37/10) = (−9/10) ÷ (37/10) = </code><strong>−9/37</strong>\n• <code>u₄₄ = 3 − (−1/6)(−1) − (1/10)(1/3) − (−9/37)(−9/10) = 3 − 1/6 − 1/30 − 81/370 = </code><strong>191/74</strong>" },
      { scene: 3, title: "前代解 Ly = b（从上往下，b = [6, 1, 5, −5]ᵀ）", body: "• <code>y₁ = b₁ = </code><strong>6</strong>\n• <code>y₂ = 1 − (1/3)×6 = 1 − 2 = </code><strong>−1</strong>\n• <code>y₃ = 5 − (1/6)×6 − (1/5)×(−1) = 5 − 1 + 1/5 = </code><strong>21/5</strong>\n• <code>y₄ = −5 − (−1/6)×6 − (1/10)×(−1) − (−9/37)×(21/5) = −5 + 1 + 1/10 + 189/185 = </code><strong>−213/74</strong>" },
      { scene: 4, title: "回代解 Ux = y（从下往上，分母齐刷刷通分为 191！）", body: "• <code>x₄ = (−213/74) ÷ (191/74) = </code><strong>−213/191</strong>\n• <code>x₃ = [21/5 − (−9/10)(−213/191)] ÷ (37/10) = </code><strong>165/191</strong>\n• <code>x₂ = [−1 − (2/3)(165/191) − (1/3)(−213/191)] ÷ (10/3) = </code><strong>−69/191</strong>\n• <code>x₁ = [6 − 2(−69/191) − 165/191 + (−213/191)] ÷ 6 = </code><strong>151/191</strong>\n最终精确解：<strong>x = (1/191)·(151, −69, 165, −213)ᵀ</strong> ✓" }
    ],
    "p63-6": [
      { scene: 0, title: "Cholesky 第 1 列：左上角开方，其余除以 l₁₁", body: "给定 A = [[16, 4, 8], [4, 5, −4], [8, −4, 22]]，b = [−4, 3, 10]ᵀ（对称正定 ✓）。\n• 对角元：<code>l₁₁ = √16 = </code><strong>4</strong>\n• 同列下方：<code>l₂₁ = 4 ÷ 4 = </code><strong>1</strong>，<code>l₃₁ = 8 ÷ 4 = </code><strong>2</strong>" },
      { scene: 1, title: "Cholesky 第 2、3 列：减左侧平方和再开方", body: "• 第 2 列对角：<code>l₂₂ = √(a₂₂ − l₂₁²) = √(5 − 1²) = √4 = </code><strong>2</strong>\n• 第 2 列下方：<code>l₃₂ = (a₃₂ − l₃₁ l₂₁) ÷ l₂₂ = (−4 − 2×1) ÷ 2 = −6 ÷ 2 = </code><strong>−3</strong>\n• 第 3 列对角：<code>l₃₃ = √(a₃₃ − l₃₁² − l₃₂²) = √(22 − 2² − (−3)²) = √(22 − 4 − 9) = √9 = </code><strong>3</strong>\n得到整洁整数下三角阵：<strong>L = [[4, 0, 0], [1, 2, 0], [2, −3, 3]]</strong>！" },
      { scene: 2, title: "前代解 Ly = b（从上往下，b = [−4, 3, 10]ᵀ）", body: "• 第 1 行 <code>4y₁ = −4</code> ⇒ <strong>y₁ = −1</strong>\n• 第 2 行 <code>1·(−1) + 2y₂ = 3 ⇒ 2y₂ = 4</code> ⇒ <strong>y₂ = 2</strong>\n• 第 3 行 <code>2(−1) + (−3)(2) + 3y₃ = 10 ⇒ −8 + 3y₃ = 10 ⇒ 3y₃ = 18</code> ⇒ <strong>y₃ = 6</strong>" },
      { scene: 3, title: "回代解 Lᵀx = y（把 L 的列横过来当方程！）", body: "Lᵀ = [[4, 1, 2], [0, 2, −3], [0, 0, 3]]，y = [−1, 2, 6]ᵀ。\n• 第 3 行：<code>3x₃ = 6</code> ⇒ <strong>x₃ = 2</strong>\n• 第 2 行：<code>2x₂ − 3×2 = 2 ⇒ 2x₂ = 8</code> ⇒ <strong>x₂ = 4</strong>\n• 第 1 行：<code>4x₁ + 1×4 + 2×2 = −1 ⇒ 4x₁ = −9</code> ⇒ <strong>x₁ = −9/4</strong>\n最终解：<strong>x = (−9/4, 4, 2)ᵀ</strong> ✓" }
    ],
    "p63-10": [
      { scene: 0, title: "“追”第 1 步：递推 lᵢ 与 uᵢ（发现通项规律！）", body: "7 阶三对角阵：主对角全为 2，次对角全为 −1，右端 d = [1, 0, 0, 0, 0, 0, 0]ᵀ。\n递推式：<code>u₁ = 2</code>；<code>lᵢ = −1 / uᵢ₋₁</code>；<code>uᵢ = 2 − lᵢ·(−1) = 2 + lᵢ</code>。\n• i=2：<code>l₂ = −1/2</code>，<code>u₂ = 2 − 1/2 = 3/2</code>\n• i=3：<code>l₃ = −1/(3/2) = −2/3</code>，<code>u₃ = 2 − 2/3 = 4/3</code>\n规律一目了然：<strong>lᵢ = −(i−1)/i，uᵢ = (i+1)/i</strong>（直到 l₇ = −6/7, u₇ = 8/7）！" },
      { scene: 1, title: "“追”第 2 步：前代求 y₁ … y₇（分子分母一路约分）", body: "因 d₂=…=d₇=0，前代公式化简为 <code>y₁ = 1</code>，<code>yᵢ = 0 − lᵢ yᵢ₋₁ = [(i−1)/i] · yᵢ₋₁</code>。\n• <code>y₂ = (1/2)×1 = 1/2</code>\n• <code>y₃ = (2/3)×(1/2) = 1/3</code>\n• 依次约分得：<strong>yᵢ = 1/i</strong>（y = [1, 1/2, 1/3, 1/4, 1/5, 1/6, 1/7]ᵀ）！" },
      { scene: 2, title: "“赶”第 3 步：从右向左回代 x₇ … x₁", body: "回代公式：<code>x₇ = y₇ / u₇</code>，<code>xᵢ = (yᵢ + xᵢ₊₁) / uᵢ</code>（因上对角 cᵢ = −1，移项变 +xᵢ₊₁）。\n• <code>x₇ = (1/7) ÷ (8/7) = </code><strong>1/8</strong>\n• <code>x₆ = (1/6 + 1/8) ÷ (7/6) = (7/24) × (6/7) = </code><strong>2/8</strong>\n• <code>x₅ = (1/5 + 2/8) ÷ (6/5) = (9/20) × (5/6) = </code><strong>3/8</strong>\n依次倒推得完整精确解：<strong>x = (7/8, 6/8, 5/8, 4/8, 3/8, 2/8, 1/8)ᵀ</strong> ✓" }
    ],
    "p64-11": [
      { scene: 0, title: "求 A⁻¹ 与无穷条件数 Cond(A)∞", body: "给定 A = [[1, 1], [−5, 1]]。\n① 算 ‖A‖∞（最大行绝对值和）：第 1 行 |1|+|1|=2，第 2 行 |−5|+|1|=6 ⇒ <strong>‖A‖∞ = 6</strong>。\n② 求 A⁻¹：<code>det(A) = 1×1 − 1×(−5) = 6</code>，主对角互换、副对角变号除以 6：\n   <strong>A⁻¹ = [[1/6, −1/6], [5/6, 1/6]]</strong>。\n③ 算 ‖A⁻¹‖∞：第 1 行 1/6+1/6 = 1/3，第 2 行 5/6+1/6 = 1 ⇒ <strong>‖A⁻¹‖∞ = 1</strong>。\n④ 相乘得条件数：<strong>Cond(A)∞ = 6 × 1 = 6</strong>。" },
      { scene: 1, title: "对称正定阵 B 的 2-条件数（免求逆秒杀）", body: "给定 B = [[2, −1, 0], [−1, 2, −1], [0, −1, 2]]（正是 P37 #13 的对称正定阵！）。\n已算得 3 个正特征值：<code>λₘₐₓ = 2 + √2</code>，<code>λ₂ = 2</code>，<code>λₘᵢₙ = 2 − √2</code>。\n直接套对称正定阵 2-条件数公式并分母有理化：\n<code>Cond(B)₂ = (2 + √2) / (2 − √2) = (2 + √2)² / (4 − 2) = (6 + 4√2) / 2 = </code><strong>3 + 2√2 ≈ 5.8284</strong>！" }
    ],

    /* ---------- 第 2 章：迭代法与共轭梯度法 (6 题) ---------- */
    "p89-2": [
      { scene: 0, title: "主对角全为 10：移项写出 Jacobi 与 GS 迭代式", body: "原方程组：<code>10x₁ − x₂ = 9</code>；<code>−x₁ + 10x₂ − 2x₃ = 7</code>；<code>−2x₂ + 10x₃ = 6</code>。\n逐行移项除以 10：\n• <strong>Jacobi</strong>（右端全用旧轮 k）：<code>x₁⁽ᵏ⁺¹⁾=(9+x₂⁽ᵏ⁾)/10</code>，<code>x₂⁽ᵏ⁺¹⁾=(7+x₁⁽ᵏ⁾+2x₃⁽ᵏ⁾)/10</code>，<code>x₃⁽ᵏ⁺¹⁾=(6+2x₂⁽ᵏ⁾)/10</code>\n• <strong>GS</strong>（右端立刻用刚算出的 k+1 新值）：<code>x₂⁽ᵏ⁺¹⁾=(7+x₁⁽ᵏ⁺¹⁾+2x₃⁽ᵏ⁾)/10</code>，<code>x₃⁽ᵏ⁺¹⁾=(6+2x₂⁽ᵏ⁺¹⁾)/10</code>" },
      { scene: 1, title: "第 1 步手算对比（从 x⁽⁰⁾ = (0, 0, 0)ᵀ 出发）", body: "• <strong>Jacobi 第 1 步</strong>（全代 0）：\n  <code>x₁⁽¹⁾ = (9+0)/10 = 0.9</code>；<code>x₂⁽¹⁾ = (7+0+0)/10 = 0.7</code>；<code>x₃⁽¹⁾ = (6+0)/10 = 0.6</code>\n• <strong>GS 第 1 步</strong>（现算现用！）：\n  <code>x₁⁽¹⁾ = (9+0)/10 = 0.9</code>\n  <code>x₂⁽¹⁾ = (7 + 0.9 + 0)/10 = </code><strong>0.79</strong>（立刻用了 0.9！）\n  <code>x₃⁽¹⁾ = (6 + 2×0.79)/10 = 7.58/10 = </code><strong>0.758</strong>（立刻用了 0.79！）" },
      { scene: 2, title: "推进至 k = 5 并与精确解对比误差", body: "精确解 <code>x* = (473, 455, 376)ᵀ/475 ≈ (0.995789, 0.957895, 0.791579)ᵀ</code>。\n• Jacobi k=5：<code>(0.99555, 0.95725, 0.7911)ᵀ</code>，最大误差 <strong>6.45×10⁻⁴</strong>（未达 10⁻⁵）\n• GS k=5：<code>(0.995787, 0.957894, 0.791579)ᵀ</code>，最大误差 <strong>2.1×10⁻⁶ < 10⁻⁵ ✓</strong>（比 Jacobi 精确 300 倍！）" }
    ],
    "p90-3": [
      { scene: 0, title: "写 Jacobi 迭代阵 B_J 并算谱半径 ρ(B_J)", body: "给定 A = [[1, 2, −2], [1, 1, 1], [2, 1, 1]]，主对角全为 1（D = I），故 <code>B_J = I − A = [[0, −2, 2], [−1, 0, −1], [−2, −1, 0]]</code>。\n按第 1 行展开 <code>det(λI − B_J) = det[[λ, 2, −2], [1, λ, 1], [2, 1, λ]]</code>：\n<code>= λ(λ² − 1) − 2(λ − 2) − 2(1 − 2λ) = λ³ − λ − 2λ + 4 − 2 + 4λ = λ³ + λ + 2 = (λ + 1)(λ² − λ + 2) = 0</code>。\n解得 <code>λ₁ = −1</code>，<code>λ₂,₃ = (1 ± i√7)/2</code>，模长 <code>|(1±i√7)/2| = √((1+7)/4) = √2 ≈ 1.414</code>。\n结论：<strong>ρ(B_J) = √2 > 1 ⇒ Jacobi 发散！</strong>" },
      { scene: 1, title: "写 GS 迭代阵 B_G 并算谱半径 ρ(B_G)", body: "逐行消去新分量得 <code>B_G = [[0, −2, 2], [0, 2, −3], [0, 2, −1]]</code>（第 1 列全 0！）。\n沿第 1 列展开 <code>det(λI − B_G) = λ·det[[λ−2, 3], [−2, λ+1]] = λ(λ² − λ + 4) = 0</code>。\n解得 <code>λ₁ = 0</code>，<code>λ₂,₃ = (1 ± i√15)/2</code>，模长 <code>√((1+15)/4) = </code><strong>2</strong>。\n结论：<strong>ρ(B_G) = 2 > 1 ⇒ Gauss-Seidel 同样发散！</strong>" }
    ],
    "p90-4": [
      { scene: 0, title: "求 2×2 含参阵 A = [[a,1],[1,a]] 的 ρ(B_J) 与 ρ(B_G)", body: "① <code>B_J = [[0, −1/a], [−1/a, 0]]</code>，特征方程 <code>λ² − 1/a² = 0</code> ⇒ <code>λ = ±1/a</code> ⇒ <strong>ρ(B_J) = 1/|a|</strong>。\n② <code>B_G = [[0, −1/a], [0, 1/a²]]</code>（上三角阵，直接读主对角元！）⇒ <code>λ = 0, 1/a²</code> ⇒ <strong>ρ(B_G) = 1/a²</strong>。\n③ 两者收敛充要条件均为 ρ < 1 ⇔ <strong>|a| > 1</strong>。" },
      { scene: 1, title: "算渐近收敛速度比 R(B_J) : R(B_G)", body: "当 |a| > 1 时，套渐近收敛速度公式 <code>R(B) = −ln ρ(B)</code>：\n• <code>R(B_J) = −ln(1/|a|) = ln|a|</code>\n• <code>R(B_G) = −ln(1/a²) = 2 ln|a| = 2 R(B_J)</code>\n结论：<strong>R(B_J) : R(B_G) = 1 : 2</strong>（同样精度下，GS 所需迭代步数只有 Jacobi 的一半！）" }
    ],
    "p90-6": [
      { scene: 0, title: "算 3×3 三对角阵的 B_J 特征值与收敛范围", body: "A = [[1, a, 0], [a, 1, a], [0, a, 1]]，故 <code>B_J = [[0, −a, 0], [−a, 0, −a], [0, −a, 0]]</code>。\n展开 <code>det(λI − B_J) = λ(λ² − a²) − a(aλ) = λ(λ² − 2a²) = 0</code>。\n特征值为 <code>0, +√2 a, −√2 a</code> ⇒ <strong>ρ(B_J) = √2|a|</strong>。\n收敛条件：<code>√2|a| < 1 ⇔ </code><strong>|a| < √2/2</strong>。" },
      { scene: 1, title: "算 B_G 特征值（验证 ρ(B_G) = [ρ(B_J)]²）", body: "<code>B_G = [[0, −a, 0], [0, a², −a], [0, −a³, a²]]</code>（第 1 列全 0）。\n沿第 1 列展开：<code>det(λI − B_G) = λ[(λ − a²)² − a⁴] = λ(λ² − 2a²λ) = λ²(λ − 2a²) = 0</code>。\n特征值为 <code>0, 0, 2a²</code> ⇒ <strong>ρ(B_G) = 2a²</strong>。\n收敛条件：<code>2a² < 1 ⇔ </code><strong>|a| < √2/2</strong>（与 Jacobi 范围一致，且 GS 速度翻倍！）。" }
    ],
    "p90-8": [
      { scene: 0, title: "先验对称正定三对角，再求 ρ(B_J) = 1/√20", body: "A = [[10, −1, 0], [−1, 10, −2], [0, −2, 10]]（对称三对角）。\n① 顺序主子式：<code>Δ₁ = 10 > 0</code>，<code>Δ₂ = 100−1 = 99 > 0</code>，<code>Δ₃ = 10×96 − 10 = 950 > 0</code> ⇒ 对称正定 ✓（可套 Young 公式！）。\n② <code>B_J = [[0, 1/10, 0], [1/10, 0, 1/5], [0, 1/5, 0]]</code>。\n③ <code>det(λI − B_J) = λ(λ² − 1/25) − (1/100)λ = λ(λ² − 1/20) = 0</code> ⇒ <strong>ρ(B_J) = 1/√20</strong>（ρ² = 1/20）。" },
      { scene: 1, title: "套公式求最优 ω_b、ρ(B_{ω_b}) 与收敛率 R", body: "① 最优松弛因子（分母有理化）：\n<code>ω_b = 2 / [1 + √(1 − 1/20)] = 2 / (1 + √95/10) = 20 / (10 + √95) = 20(10−√95)/(100−95) = </code><strong>40 − 4√95 ≈ 1.012823</strong>\n② 最优谱半径：<strong>ρ(B_{ω_b}) = ω_b − 1 = 39 − 4√95 ≈ 0.012823</strong>\n③ 渐近收敛率（利用 <code>(39−4√95)(39+4√95)=1521−1520=1</code>）：\n<strong>R = −ln(39 − 4√95) = ln(39 + 4√95) ≈ 4.3565</strong>！" },
      { scene: 2, title: "用 ω_b ≈ 1.012823 手算前 3 步 SOR 迭代", body: "公式：<code>xᵢ⁽ᵏ⁺¹⁾ = (1 − ω_b)xᵢ⁽ᵏ⁾ + (ω_b/10)(bᵢ − 其余项)</code>，初值 (0, 0, 0)：\n• k=1：<code>x₁⁽¹⁾ = 1.012823×0.9 = 0.911540</code>；<code>x₂⁽¹⁾ = 1.012823×(7+0.911540)/10 = 0.801299</code>；<code>x₃⁽¹⁾ = 1.012823×(6+2×0.801299)/10 = 0.770008</code>\n• k=2：<code>(0.981009, 0.954036, 0.791074)ᵀ</code>\n• k=3：<strong>(0.995588, 0.957822, 0.791571)ᵀ</strong>（仅 3 步就已逼近真解 4 位小数！）" }
    ],
    "p91-12": [
      { scene: 0, title: "验正定 + k = 0 初始化 r⁽⁰⁾, p⁽⁰⁾, Ap⁽⁰⁾", body: "给定 A = [[6, 3], [3, 2]]，b = [0, −1]ᵀ。\n① 验对称正定：Aᵀ = A，<code>Δ₁ = 6 > 0</code>，<code>Δ₂ = 6×2 − 3×3 = 3 > 0</code> ✓。\n② 取 <code>x⁽⁰⁾ = [0, 0]ᵀ</code>，则 <strong>r⁽⁰⁾ = b − Ax⁽⁰⁾ = [0, −1]ᵀ</strong>，<strong>p⁽⁰⁾ = r⁽⁰⁾ = [0, −1]ᵀ</strong>。\n③ 算矩阵向量积：<code>Ap⁽⁰⁾ = [6×0 + 3×(−1), 3×0 + 2×(−1)]ᵀ = </code><strong>[−3, −2]ᵀ</strong>。" },
      { scene: 1, title: "第 1 步：算 α₀ = 1/2，更新 x⁽¹⁾ 与 r⁽¹⁾", body: "① 步长：<code>α₀ = (r⁽⁰⁾ᵀr⁽⁰⁾) / (p⁽⁰⁾ᵀAp⁽⁰⁾) = (0²+(−1)²) / (0×(−3)+(−1)×(−2)) = </code><strong>1/2</strong>\n② 更新解：<code>x⁽¹⁾ = [0, 0]ᵀ + (1/2)[0, −1]ᵀ = </code><strong>[0, −1/2]ᵀ</strong>\n③ 更新残差：<code>r⁽¹⁾ = [0, −1]ᵀ − (1/2)[−3, −2]ᵀ = [0 + 3/2, −1 + 1]ᵀ = </code><strong>[3/2, 0]ᵀ</strong>\n自检：<code>r⁽¹⁾ᵀr⁽⁰⁾ = (3/2)×0 + 0×(−1) = 0</code>（残差正交 ✓）" },
      { scene: 2, title: "算 β₀ = 9/4，构造 A-共轭方向 p⁽¹⁾", body: "① <code>β₀ = ‖r⁽¹⁾‖² / ‖r⁽⁰⁾‖² = [(3/2)² + 0²] / [0² + (−1)²] = </code><strong>9/4</strong>\n② <code>p⁽¹⁾ = r⁽¹⁾ + β₀ p⁽⁰⁾ = [3/2, 0]ᵀ + (9/4)[0, −1]ᵀ = </code><strong>[3/2, −9/4]ᵀ</strong>\n自检 A-共轭：<code>Ap⁽¹⁾ = [6(3/2)+3(−9/4), 3(3/2)+2(−9/4)]ᵀ = [9/4, 0]ᵀ</code>，<code>p⁽⁰⁾ᵀAp⁽¹⁾ = 0</code> ✓！" },
      { scene: 3, title: "第 2 步：算 α₁ = 2/3，直达精确解 x* = (1, −2)ᵀ！", body: "① <code>p⁽¹⁾ᵀAp⁽¹⁾ = (3/2)×(9/4) + (−9/4)×0 = 27/8</code>\n② <code>α₁ = (r⁽¹⁾ᵀr⁽¹⁾) / (p⁽¹⁾ᵀAp⁽¹⁾) = (9/4) ÷ (27/8) = (9/4)×(8/27) = </code><strong>2/3</strong>\n③ <code>x⁽²⁾ = [0, −1/2]ᵀ + (2/3)[3/2, −9/4]ᵀ = [1, −1/2 − 3/2]ᵀ = </code><strong>[1, −2]ᵀ</strong>\n④ <code>r⁽²⁾ = [3/2, 0]ᵀ − (2/3)[9/4, 0]ᵀ = [0, 0]ᵀ</code>（残差归零，2 步精确终止！）" }
    ],

    /* ---------- 第 3 章：非线性方程求根 (5 题) ---------- */
    "p115-4": [
      { scene: 0, title: "单调性 + 端点变号锁定 3x² − eˣ = 0 的 3 个根", body: "令 f(x) = 3x² − eˣ：\n• x ≤ 0 时 <code>f'(x) = 6x − eˣ < 0</code> 严格递减，且 <code>f(−1)=3−e⁻¹>0, f(0)=−1<0</code> ⇒ 唯一负根 <strong>α₋ ∈ (−1, 0)</strong>。\n• x > 0 时：<code>f(0)=−1<0, f(1)=3−e>0, f(3)=27−e³>0, f(4)=48−e⁴<0</code> ⇒ 两个正根 <strong>α₊ ∈ (0, 1)</strong> 与 <strong>α₃ ∈ (3, 4)</strong>。" },
      { scene: 1, title: "为 3 个根分别构造压缩映射（验证 |φ'(x)| ≤ q < 1）", body: "• <strong>负根 [−1, 0]</strong>：<code>φ₁(x) = −e^{x/2}/√3</code>，导数 <code>|φ₁'(x)| = e^{x/2}/(2√3) ≤ 1/(2√3) ≈ 0.289 < 1</code> ✓\n• <strong>小正根 [0, 1]</strong>：<code>φ₂(x) = +e^{x/2}/√3</code>，导数 <code>|φ₂'(x)| ≤ √e/(2√3) ≈ 0.476 < 1</code> ✓\n• <strong>大正根 [3, 4]</strong>：不能用开方（会发散）！改取对数 <code>φ₃(x) = ln(3x²)</code>，导数 <code>|φ₃'(x)| = 2/x ≤ 2/3 ≈ 0.667 < 1</code> ✓" },
      { scene: 2, title: "逐次迭代 + 后验误差界 B_k = [q/(1−q)]|x_k−x_{k-1}| ≤ 10⁻²", body: "• 负根（x₀=−0.5, q/(1−q)≈0.406）：x₁=−0.449641 → <strong>x₂ = −0.461106</strong>（B₂ = 0.00465 < 0.01 ✓）\n• 小正根（x₀=0.5, q/(1−q)≈0.908）：x₁=0.741332 → … → <strong>x₅ = 0.903281</strong>（B₅ < 0.01 ✓）\n• 大正根（x₀=3.5, q/(1−q)=2）：x₁=3.604138 → … → <strong>x₇ = 3.729915</strong>（B₇ = 0.00547 < 0.01 ✓）" }
    ],
    "p115-6": [
      { scene: 0, title: "证明 φ(x) = 4 + (2/3)cos x 在 ℝ 上全局压缩", body: "① 求导：<code>φ'(x) = −(2/3)sin x</code>。\n② 对任意 x ∈ ℝ：<strong>|φ'(x)| = (2/3)|sin x| ≤ 2/3 < 1</strong>（压缩常数 q = 2/3）。\n③ 由 Lagrange 中值定理：<code>|φ(u)−φ(v)| ≤ (2/3)|u−v|</code>，故在 ℝ 上存在唯一不动点。\n④ 后验误差界：<code>B_k = [q/(1−q)]|x_k − x_{k-1}| = [(2/3)/(1/3)]|Δx| = </code><strong>2|x_k − x_{k-1}|</strong>（别忘乘 2！）。" },
      { scene: 1, title: "从 x₀ = 3 出发手算前 4 步，检验 B_k < 10⁻³", body: "• k=1：<code>x₁ = 4 + (2/3)cos(3) = 3.340005</code>，|Δx| = 0.3400，B₁ = 0.6800\n• k=2：<code>x₂ = 4 + (2/3)cos(3.340005) = 3.346413</code>，|Δx| = 6.41×10⁻³，B₂ = 1.28×10⁻²\n• k=3：<code>x₃ = 3.347268</code>，|Δx| = 8.55×10⁻⁴，<code>B₃ = 1.71×10⁻³ > 10⁻³</code>（还没达标！）\n• k=4：<strong>x₄ = 3.347385</strong>，|Δx| = 1.16×10⁻⁴，<strong>B₄ = 2.32×10⁻⁴ < 10⁻³ ✓</strong>！" }
    ],
    "p115-8": [
      { scene: 0, title: "避开 f'(10) = 0 陷阱，定初值 x₀ = 5 与导数下界 72", body: "方程 <code>f(x) = x³ − 15x² + 319 = 0</code>，导数 <code>f'(x) = 3x² − 30x = 3x(x − 10)</code>。\n• 防坑：x = 10 处 <code>f'(10) = 0</code>（分母为 0 切线水平！绝对不能选 x₀ = 10）。\n• 定位根：<code>f(5) = 125−375+319 = 69 > 0</code>，<code>f(6) = 216−540+319 = −5 < 0</code> ⇒ 根在 (5, 6)。\n• 在 [5, 6] 上 <code>|f'(x)| = 3x(10−x)</code> 最小值在 x=6 处：<code>3×6×4 = 72</code> ⇒ 误差界 <strong>|x_k − α| ≤ |f(x_k)| / 72</strong>！" },
      { scene: 1, title: "Newton 切线法 2 步直达 10⁻⁶ 精度", body: "公式：<code>x_{k+1} = x_k − (x_k³ − 15x_k² + 319) / (3x_k² − 30x_k)</code>。\n• <strong>第 1 步（x₀ = 5）</strong>：<code>f(5) = 69</code>，<code>f'(5) = 3×25 − 150 = −75</code>\n  <code>x₁ = 5 − 69 / (−75) = 5 + 0.92 = </code><strong>5.92</strong>\n• <strong>第 2 步（x₁ = 5.92）</strong>：<code>f(5.92) = 0.778688</code>，<code>f'(5.92) = −72.4608</code>\n  <code>x₂ = 5.92 − 0.778688 / (−72.4608) ≈ </code><strong>5.9307463346</strong>\n• 误差验算：<code>|f(x₂)|/72 = 3.200×10⁻⁴ / 72 = 4.444×10⁻⁶ < 10⁻⁴ ✓</code>（2 步收工！）" }
    ],
    "p115-9": [
      { scene: 0, title: "第 1 条割线：连接 (5, 69) 与 (6, −5) 求 x₂", body: "割线法公式（免求导）：<code>x_{k+1} = x_k − f(x_k)·(x_k − x_{k-1}) / [f(x_k) − f(x_{k-1})]</code>。\n代入 x₀ = 5 (f₀ = 69)，x₁ = 6 (f₁ = −5)：\n<code>x₂ = 6 − (−5)×(6 − 5) / (−5 − 69) = 6 − 5/74 ≈ </code><strong>5.9324324324</strong>。\n检验误差界：<code>f(x₂) ≈ −0.12175</code> ⇒ <code>|f(x₂)|/72 ≈ 1.691×10⁻³ > 10⁻⁴</code>（需再算一步）。" },
      { scene: 1, title: "第 2 条割线：用 x₁ = 6 与 x₂ = 5.932432 求 x₃ 达标", body: "丢弃 x₀ = 5，代入 x₁ = 6 (f₁ = −5) 与 x₂ = 5.9324324324 (f₂ = −0.12175)：\n<code>x₃ = 5.9324324324 − (−0.12175)×(5.9324324324 − 6) / (−0.12175 − (−5)) ≈ </code><strong>5.9307461358</strong>。\n误差验算：<code>|f(x₃)|/72 = 3.344×10⁻⁴ / 72 = 4.644×10⁻⁶ < 10⁻⁴ ✓</code>！" }
    ],
    "p116-11": [
      { scene: 0, title: "识别二重根 m = 2，化简普通 vs 修正 Newton 公式", body: "<code>f(x) = x³ − 3x + 2 = (x − 1)²(x + 2)</code>。\n求导验证重数：<code>f(1)=0</code>，<code>f'(x)=3(x²−1) ⇒ f'(1)=0</code>，<code>f''(x)=6x ⇒ f''(1)=6 ≠ 0</code> ⇒ <strong>重数 m = 2</strong>。\n化简两套公式（约去公因子 x − 1）：\n• <strong>普通 Newton</strong>：<code>x_{k+1} = x_k − (x_k−1)(x_k+2)/[3(x_k+1)] = 2(x_k²+x_k+1) / [3(x_k+1)]</code>（仅线性收敛！）\n• <strong>修正 Newton（×2）</strong>：<code>x_{k+1} = x_k − 2(x_k−1)(x_k+2)/[3(x_k+1)] = (x_k²−x_k+4) / [3(x_k+1)]</code>（恢复二阶收敛！）" },
      { scene: 1, title: "从 x₀ = 1.2 出发手算 3 步速度碾压对比", body: "• <strong>普通 Newton</strong>：\n  x₁ = 1.103030（误差 1.03×10⁻¹）→ x₂ = 1.052356（误差 5.24×10⁻²）→ x₃ = <strong>1.026401</strong>（误差 2.64×10⁻²，每步只砍一半）\n• <strong>修正 Newton（×2）</strong>：\n  x₁ = 1.006061（误差 6.06×10⁻³）→ x₂ = 1.000006（误差 6.10×10⁻⁶）→ x₃ = <strong>1.0000000000</strong>（误差 <strong>6.21×10⁻¹²</strong>，差 9 个数量级！）" }
    ],

    /* ---------- 第 4 章：特征值与 QR 分解 (4 题) ---------- */
    "p148-3": [
      { scene: 0, title: "Householder 一步反射：算 u、uᵀu 与反射阵 P", body: "给定 b = [1, 1, 1, 1]ᵀ，长度 <code>c = ‖b‖₂ = √(1²+1²+1²+1²) = 2</code>，目标 <code>2e₁ = [2, 0, 0, 0]ᵀ</code>。\n① 算反射轴：<code>u = b − 2e₁ = [−1, 1, 1, 1]ᵀ</code>。\n② 算分母：<code>uᵀu = (−1)² + 1² + 1² + 1² = 4</code>。\n③ 代入 <code>P = I − (2/4)uuᵀ = I − (1/2)uuᵀ</code>：\n   <code>uuᵀ = [[1,−1,−1,−1],[−1,1,1,1],[−1,1,1,1],[−1,1,1,1]]</code>\n   得 <strong>P = (1/2)·[[1,1,1,1],[1,1,−1,−1],[1,−1,1,−1],[1,−1,−1,1]]</strong>（验算 Pb = [2,0,0,0]ᵀ ✓）。" },
      { scene: 1, title: "Givens 逐分量消零：G₁₂ → G₁₃ → G₁₄", body: "每次只旋转第 1 分量与第 k 分量：\n• <strong>G₁₂ 消第 2 分量</strong>：(1, 1) → <code>r = √(1²+1²) = √2</code>，<code>γ = 1/√2, σ = 1/√2</code> ⇒ 向量变 <code>[√2, 0, 1, 1]ᵀ</code>\n• <strong>G₁₃ 消第 3 分量</strong>：(√2, 1) → <code>r = √(2+1) = √3</code>，<code>γ = √(2/3), σ = 1/√3</code> ⇒ 向量变 <code>[√3, 0, 0, 1]ᵀ</code>\n• <strong>G₁₄ 消第 4 分量</strong>：(√3, 1) → <code>r = √(3+1) = 2</code>，<code>γ = √3/2, σ = 1/2</code> ⇒ 向量变 <strong>[2, 0, 0, 0]ᵀ</strong>！" },
      { scene: 2, title: "合成总正交旋转阵 J = G₁₄ G₁₃ G₁₂（注意乘积顺序！）", body: "最先作用的 G₁₂ 必须写在最右边！从右往左连乘得：\n第 1 行 <code>[1/2, 1/2, 1/2, 1/2]</code>，第 2 行 <code>[−1/√2, 1/√2, 0, 0]</code>，第 3 行 <code>[−1/√6, −1/√6, 2/√6, 0]</code>，第 4 行 <code>[−1/(2√3), −1/(2√3), −1/(2√3), √3/2]</code>。\n满足 <code>JᵀJ = I</code> 且 <strong>Jb = [2, 0, 0, 0]ᵀ</strong> ✓！" }
    ],
    "p149-5": [
      { scene: 0, title: "构造 Givens 阵 G（作用第 2, 3 行），左乘得 GA", body: "给定 A = [[2, −1, 3], [2, 0, 1], [−2, 1, 4]]，目标消去 a₃₁ = −2（且不碰第 1 行）。\n① 盯住第 1 列尾部 (2, −2)ᵀ：<code>r = √(2²+(−2)²) = 2√2</code>，<code>γ = 2/(2√2) = 1/√2</code>，<code>σ = −2/(2√2) = −1/√2</code>。\n② <code>G = [[1,0,0],[0, 1/√2, −1/√2],[0, 1/√2, 1/√2]]</code>。\n③ 左乘 GA（第 1 行不动；新 2 行 = (旧2行−旧3行)/√2；新 3 行 = (旧2行+旧3行)/√2）：\n   <strong>GA = [[2, −1, 3], [2√2, −1/√2, −3/√2], [0, 1/√2, 5/√2]]</strong>（a₃₁ 已成功归零！）。" },
      { scene: 1, title: "右乘 Gᵀ 保相似：只混合第 2、3 列，得上 Hessenberg 阵 H", body: "右乘 Gᵀ 规则：第 1 列纹丝不动！新 2 列 = (旧2列 − 旧3列)/√2，新 3 列 = (旧2列 + 旧3列)/√2：\n• 第 1 行：<code>(−1−3)/√2 = −2√2</code>，<code>(−1+3)/√2 = √2</code>\n• 第 2 行：<code>(−1/√2 − (−3/√2))/√2 = 1</code>，<code>(−1/√2 + (−3/√2))/√2 = −2</code>\n• 第 3 行：<code>(1/√2 − 5/√2)/√2 = −2</code>，<code>(1/√2 + 5/√2)/√2 = 3</code>\n结果：<strong>H = [[2, −2√2, √2], [2√2, 1, −2], [0, −2, 3]]</strong>（上 Hessenberg 且特征值完全不变 ✓）。" }
    ],
    "p149-6": [
      { scene: 0, title: "第 1 列 a₁ = (1, 2, 2)ᵀ：直接归一化求 r₁₁, q₁", body: "给定 A = [[1, 1, 1], [2, −1, −1], [2, −4, 5]]。\n① 算长度：<code>r₁₁ = ‖a₁‖₂ = √(1² + 2² + 2²) = √9 = </code><strong>3</strong>\n② 单位化：<strong>q₁ = a₁ / 3 = [1/3, 2/3, 2/3]ᵀ</strong>" },
      { scene: 1, title: "第 2 列 a₂ = (1, −1, −4)ᵀ：减投影 → 归一化得 q₂", body: "① 投影系数：<code>r₁₂ = q₁ᵀa₂ = (1/3)(1) + (2/3)(−1) + (2/3)(−4) = (1 − 2 − 8)/3 = </code><strong>−3</strong>\n② 减投影掰直：<code>u₂ = a₂ − (−3)q₁ = [1,−1,−4]ᵀ + [1,2,2]ᵀ = </code><strong>[2, 1, −2]ᵀ</strong>\n③ 算长度与单位化：<code>r₂₂ = √(2²+1²+(−2)²) = √9 = </code><strong>3</strong> ⇒ <strong>q₂ = [2/3, 1/3, −2/3]ᵀ</strong>" },
      { scene: 2, title: "第 3 列 a₃ = (1, −1, 5)ᵀ：连减两个投影得 q₃ 完工", body: "① 两个投影：<code>r₁₃ = q₁ᵀa₃ = (1 − 2 + 10)/3 = </code><strong>3</strong>；<code>r₂₃ = q₂ᵀa₃ = (2 − 1 − 10)/3 = </code><strong>−3</strong>\n② 减投影：<code>u₃ = a₃ − 3q₁ − (−3)q₂ = [1,−1,5]ᵀ − [1,2,2]ᵀ + [2,1,−2]ᵀ = </code><strong>[2, −2, 1]ᵀ</strong>\n③ 单位化：<code>r₃₃ = √(4+4+1) = </code><strong>3</strong> ⇒ <strong>q₃ = [2/3, −2/3, 1/3]ᵀ</strong>\n最终 <strong>R = [[3, −3, 3], [0, 3, −3], [0, 0, 3]]</strong>（验算 QᵀQ = I, QR = A ✓）！" }
    ],
    "p149-7": [
      { scene: 0, title: "手算前 2 步掌握归一化幂法循环套路", body: "给定 A = [[6, 2, 1], [2, 3, 1], [1, 1, 1]]，初值 <code>x⁽⁰⁾ = [1, 1, 1]ᵀ</code>。\n• <strong>k = 1</strong>：<code>z⁽¹⁾ = Ax⁽⁰⁾ = [6+2+1, 2+3+1, 1+1+1]ᵀ = [9, 6, 3]ᵀ</code>\n  挑最大分量 <strong>m₁ = 9</strong>，整体除以 9 得 <code>x⁽¹⁾ = [1, 2/3, 1/3]ᵀ</code>。\n• <strong>k = 2</strong>：<code>z⁽²⁾ = Ax⁽¹⁾ = [6 + 4/3 + 1/3, 2 + 2 + 1/3, 1 + 2/3 + 1/3]ᵀ = [23/3, 13/3, 2]ᵀ</code>\n  挑最大分量 <strong>m₂ = 23/3 ≈ 7.666667</strong>，整体除以 23/3 得 <code>x⁽²⁾ = [1, 13/23, 6/23]ᵀ ≈ [1, 0.565217, 0.260870]ᵀ</code>。" },
      { scene: 1, title: "迭代至 k = 10 与 Collatz 夹逼精度检验", body: "重复“乘 A → 提最大分量 m_k → 归一化”：\n• k=3: m₃ = 7.391304；k=4: m₄ = 7.317647；k=5: m₅ = 7.296624 …\n• 到 k=10：<strong>λ₁ ≈ 7.288011</strong>，主特征向量 <strong>x ≈ (1, 0.522902, 0.242193)ᵀ</strong>。\nCollatz 夹逼检验（正矩阵）：<code>min(zᵢ/xᵢ) ≤ λ₁ ≤ max(zᵢ/xᵢ)</code>，区间宽度 < 3.6×10⁻⁵ ≪ 10⁻³，精度达标 ✓！" }
    ],

    /* ---------- 第 5 章：插值法与三次样条 (5 题) ---------- */
    "p188-3": [
      { scene: 0, title: "一次线性插值 L₁(0.826)（选最近两点 0.82, 0.83）", body: "函数表（f(x)=eˣ，6 位小数）：<code>(0.82, 2.270500)</code>，<code>(0.83, 2.293319)</code>，<code>(0.84, 2.316367)</code>。\n换元 <code>t = (x − 0.82)/0.01</code> ⇒ <code>x = 0.826</code> 对应 <strong>t = 0.6</strong>。\n• 权重：<code>l₀ = 1 − 0.6 = 0.4</code>，<code>l₁ = 0.6</code>\n• 算值：<code>L₁(0.826) = 0.4×2.270500 + 0.6×2.293319 = 0.908200 + 1.3759914 = </code><strong>2.2841914</strong>（真值 2.28416379）" },
      { scene: 1, title: "二次抛物线插值 L₂(0.826)（用全 3 个节点 t = 0, 1, 2）", body: "代入 t = 0.6 算 3 个 Lagrange 基函数：\n• <code>l₀ = (0.6−1)(0.6−2) / [(0−1)(0−2)] = (−0.4)(−1.4)/2 = </code><strong>0.28</strong>\n• <code>l₁ = (0.6−0)(0.6−2) / [(1−0)(1−2)] = 0.6(−1.4)/(−1) = </code><strong>0.84</strong>\n• <code>l₂ = (0.6−0)(0.6−1) / [(2−0)(2−1)] = 0.6(−0.4)/2 = </code><strong>−0.12</strong>（自检和 = 0.28+0.84−0.12 = 1 ✓）\n• 加权求和：<code>L₂(0.826) = 0.28×2.270500 + 0.84×2.293319 − 0.12×2.316367 = </code><strong>2.28416392</strong>（误差仅 1.33×10⁻⁷！）" },
      { scene: 2, title: "总误差界 = 截断误差界 + 舍入误差界（防漏算！）", body: "表值舍入误差 <code>ε ≤ 5×10⁻⁷</code>，传播后为 <code>(Σ|lᵢ|)·ε</code>：\n• <strong>一次总误差界</strong>：截断 <code>|R₁| ≤ (e^{0.83}/2)|0.006×(−0.004)| = 1.2×10⁻⁵ e^{0.83}</code>，加上 <code>(0.4+0.6)×5×10⁻⁷</code> ⇒ <strong>< 2.8020×10⁻⁵</strong>。\n• <strong>二次总误差界</strong>：截断 <code>|R₂| ≤ (e^{0.84}/6)|0.006×(−0.004)×(−0.014)| = 5.6×10⁻⁸ e^{0.84}</code>，加上 <code>(0.28+0.84+0.12)×5×10⁻⁷ = 1.24×5×10⁻⁷</code> ⇒ <strong>< 7.4972×10⁻⁷</strong>！" }
    ],
    "p188-7": [
      { scene: 0, title: "逐格算一阶均差 f[xᵢ, xᵢ₊₁]", body: "节点表：(1, 3)，(3/2, 13/4)，(0, 3)，(2, 5/3)。\n• <code>f[1, 3/2] = (13/4 − 3) ÷ (3/2 − 1) = (1/4) ÷ (1/2) = </code><strong>1/2</strong>\n• <code>f[3/2, 0] = (3 − 13/4) ÷ (0 − 3/2) = (−1/4) ÷ (−3/2) = </code><strong>1/6</strong>\n• <code>f[0, 2] = (5/3 − 3) ÷ (2 − 0) = (−4/3) ÷ 2 = </code><strong>−2/3</strong>" },
      { scene: 1, title: "算二阶与三阶均差（盯紧分母跨度！）", body: "• 二阶（跨 2 格）：\n  <code>f[1, 3/2, 0] = (1/6 − 1/2) ÷ (0 − 1) = (−1/3) ÷ (−1) = </code><strong>1/3</strong>\n  <code>f[3/2, 0, 2] = (−2/3 − 1/6) ÷ (2 − 3/2) = (−5/6) ÷ (1/2) = </code><strong>−5/3</strong>\n• 三阶（跨 3 格，分母是 x₃ − x₀ = 2 − 1 = 1）：\n  <code>f[1, 3/2, 0, 2] = (−5/3 − 1/3) ÷ (2 − 1) = (−2) ÷ 1 = </code><strong>−2</strong>" },
      { scene: 2, title: "抄第一行 4 个数拼出 N₃(x) 与余项", body: "直接抄均差表第一行 <strong>3, 1/2, 1/3, −2</strong>，依次乘累积因子：\n<strong>N₃(x) = 3 + (1/2)(x−1) + (1/3)(x−1)(x−3/2) − 2x(x−1)(x−3/2)</strong>\n余项：<code>R₃(x) = [f⁽⁴⁾(ξ)/24] · x(x−1)(x−3/2)(x−2)</code>。" }
    ],
    "p189-9": [
      { scene: 0, title: "换元 t = 2(x − 1)，展开两点三次 Hermite 基函数", body: "已知 x₀ = 1, x₁ = 1.5（步长 <strong>h = 1/2</strong>），<code>y₀ = 1.105170918</code>, <code>d₀ = 0.221034184</code>, <code>y₁ = 1.252322716</code>, <code>d₁ = 0.375696815</code>。\n令 <code>t = (x − 1)/0.5 = 2(x − 1)</code>，套 4 个标准基函数（导数项别忘乘 h = 0.5！）：\n<code>H₃(t) = y₀(1 − 3t² + 2t³) + (h·d₀)(t − 2t² + t³) + y₁(3t² − 2t³) + (h·d₁)(t³ − t²)</code>\n先算 <code>h·d₀ = 0.110517092</code>，<code>h·d₁ = 0.187848407</code>。" },
      { scene: 1, title: "按 t 的幂次合并系数并验算 t = 1（x = 1.5）", body: "• 常数项：<code>y₀ = 1.105170918</code>\n• t 项：<code>h·d₀ = 0.110517092</code>\n• t² 项：<code>3(y₁ − y₀) − 2(h·d₀) − (h·d₁) = 0.441455394 − 0.221034184 − 0.187848407 = 0.032572803</code>\n• t³ 项：<code>2(y₀ − y₁) + h·d₀ + h·d₁ = −0.294303596 + 0.298365499 = 0.004061903</code>\n最终：<strong>H₃(t) = 1.105170918 + 0.110517092t + 0.032572803t² + 0.004061903t³</strong>（t=1 时四项之和正好 = 1.252322716 ✓）！" }
    ],
    "p189-10": [
      { scene: 0, title: "利用 p(0) = p'(0) = 0 巧设 p(x) = ax³ + bx² 求解", body: "已知条件：<code>p(0) = 0</code>, <code>p'(0) = 0</code>, <code>p(1) = 1</code>, <code>p(2) = 1</code>。\n因为 0 是二重根条件，常数项与一次项均为 0，直接设 <code>p(x) = ax³ + bx²</code>！\n代入另外两点得 2×2 方程组：\n① <code>p(1) = a + b = 1</code>\n② <code>p(2) = 8a + 4b = 1</code>\n用 ② − 4×① 消 b：<code>4a = 1 − 4 = −3 ⇒ </code><strong>a = −3/4</strong>，代回 ① 得 <strong>b = 7/4</strong>。\n所以 <strong>p(x) = −(3/4)x³ + (7/4)x²</strong>！" },
      { scene: 1, title: "写出重节点 Hermite 余项公式", body: "口诀：节点给几个条件就写几次方！\n• 节点 x = 0 给了函数值 + 导数（2 个条件）→ <code>x²</code>\n• 节点 x = 1 和 x = 2 各给 1 个条件 → <code>(x − 1)(x − 2)</code>\n共 4 个条件，分母为 4! = 24：<strong>R(x) = [f⁽⁴⁾(ξ) / 24] · x²(x − 1)(x − 2)</strong>！" }
    ],
    "p189-14": [
      { scene: 0, title: "算 3 段步长 hᵢ 与割线斜率 δᵢ", body: "4 个节点：(−3, 2), (−2, 0), (1, 3), (4, 1)。\n• 步长：<code>h₀ = −2−(−3) = 1</code>，<code>h₁ = 1−(−2) = 3</code>，<code>h₂ = 4−1 = 3</code>。\n• 斜率：<code>δ₀ = (0−2)/1 = −2</code>，<code>δ₁ = (3−0)/3 = 1</code>，<code>δ₂ = (1−3)/3 = −2/3</code>。" },
      { scene: 1, title: "自然边界 M₀ = M₃ = 0，解 2×2 三弯矩方程求 M₁, M₂", body: "三弯矩公式：<code>h_{i-1}M_{i-1} + 2(h_{i-1}+hᵢ)Mᵢ + hᵢM_{i+1} = 6(δᵢ − δ_{i-1})</code>。\n• i=1（M₀=0）：<code>2(1+3)M₁ + 3M₂ = 6(1 − (−2)) ⇒ </code><strong>8M₁ + 3M₂ = 18</strong>\n• i=2（M₃=0）：<code>3M₁ + 2(3+3)M₂ = 6(−2/3 − 1) ⇒ </code><strong>3M₁ + 12M₂ = −10</strong>\n用 Cramer 法则：<code>det = 8×12 − 3×3 = 87</code>；\n• <code>M₁ = (18×12 − 3×(−10))/87 = 246/87 = </code><strong>82/29</strong>\n• <code>M₂ = (8×(−10) − 3×18)/87 = </code><strong>−134/87</strong>" },
      { scene: 2, title: "代入每段公式写出 3 段自然三次样条", body: "套模板 <code>Sᵢ(x) = [Mᵢ(xᵢ₊₁−x)³ + Mᵢ₊₁(x−xᵢ)³]/(6hᵢ) + (yᵢ − Mᵢhᵢ²/6)(xᵢ₊₁−x)/hᵢ + (yᵢ₊₁ − Mᵢ₊₁hᵢ²/6)(x−xᵢ)/hᵢ</code>：\n• 段 1 [−3, −2]（h₀=1, M₀=0, M₁=82/29）：把 4 个数代入即得第 1 段三次多项式\n• 段 2 [−2, 1]（h₁=3, M₁=82/29, M₂=−134/87）：代入得第 2 段\n• 段 3 [1, 4]（h₂=3, M₂=−134/87, M₃=0）：代入得第 3 段（相邻段在 −2 与 1 处函数值、一阶导、二阶导全连续 ✓！）" }
    ],

    /* ---------- 第 6 章：函数逼近与最小二乘拟合 (3 题) ---------- */
    "p223-6": [
      { scene: 0, title: "在 [0, 2] 上算 5 个定积分内积填入法方程", body: "内积 <code>(g, h) = ∫₀² g(x)h(x)dx</code>，基函数 {1, x}：\n• <code>(1,1) = ∫₀² 1 dx = 2</code>；<code>(1,x) = [x²/2]₀² = 2</code>；<code>(x,x) = [x³/3]₀² = 8/3</code>\n• <code>(eˣ,1) = [eˣ]₀² = e² − 1</code>\n• 分部积分：<code>(eˣ,x) = [xeˣ − eˣ]₀² = (2e²−e²) − (0−1) = e² + 1</code>" },
      { scene: 1, title: "两式相减巧消 e²，手算解出 a₁ 与 a₀", body: "法方程：① <code>2a₀ + 2a₁ = e² − 1</code>；② <code>2a₀ + (8/3)a₁ = e² + 1</code>。\n• ② − ①：<code>(8/3 − 2)a₁ = (e²+1) − (e²−1) = 2 ⇒ (2/3)a₁ = 2 ⇒ </code><strong>a₁ = 3</strong>\n• 代回 ①：<code>2a₀ + 2×3 = e² − 1 ⇒ 2a₀ = e² − 7 ⇒ </code><strong>a₀ = (e² − 7)/2 ≈ 0.194528</strong>" },
      { scene: 2, title: "写逼近直线并算均方误差 ‖eˣ − p₁*‖₂", body: "最佳一次逼近直线：<strong>p₁*(x) = 3x + (e²−7)/2 ≈ 3x + 0.194528</strong>。\n先算 <code>(eˣ, eˣ) = ∫₀² e²ˣdx = (e⁴ − 1)/2</code>，代入误差公式：\n<code>‖eˣ − p₁*‖₂² = (e⁴−1)/2 − [(e²−7)/2](e²−1) − 3(e²+1) = e² − 7 ≈ 0.389056</code>\n开方得均方误差：<strong>‖eˣ − p₁*‖₂ = √(e²−7) ≈ 0.623744</strong>！" }
    ],
    "p223-9": [
      { scene: 0, title: "逐项汇总 8 组数据的 4 个求和量（n = 8）", body: "xᵢ = −1,0,1,2,3,4,5,6；yᵢ = 10,9,7,5,4,3,0,−1：\n• <code>Σxᵢ = −1+0+1+2+3+4+5+6 = </code><strong>20</strong>\n• <code>Σxᵢ² = 1+0+1+4+9+16+25+36 = </code><strong>92</strong>\n• <code>Σyᵢ = 10+9+7+5+4+3+0−1 = </code><strong>37</strong>\n• <code>Σxᵢyᵢ = (−10)+0+7+10+12+12+0+(−6) = </code><strong>25</strong>" },
      { scene: 1, title: "解 2×2 法方程组求斜率 a 与截距 b", body: "设 y = ax + b，法方程：① <code>92a + 20b = 25</code>；② <code>20a + 8b = 37</code>。\n• 2×① − 5×② 消 b：<code>(184 − 100)a = 50 − 185 ⇒ 84a = −135 ⇒ </code><strong>a = −45/28 ≈ −1.6071</strong>\n• 代回 ②：<code>8b = 37 − 20×(−45/28) = 37 + 225/7 = 484/7 ⇒ </code><strong>b = 121/14 ≈ 8.6429</strong>" },
      { scene: 2, title: "写拟合直线并核算残差平方和 S", body: "最小二乘直线：<strong>y = −(45/28)x + 121/14</strong>。\n残差平方和：<strong>S = Σ(yᵢ − ŷᵢ)² = 39/28 ≈ 1.3929</strong>，均方根误差 <code>RMSE = √(39/224) ≈ 0.4173</code> ✓！" }
    ],
    "p223-10": [
      { scene: 0, title: "两边取自然对数 y → z = ln y 并列表求和（n = 5）", body: "对 <code>y = c e^{ax}</code> 两边取 ln 得直线 <code>z = ln y = b + ax</code>（其中 <strong>b = ln c</strong>）。\n逐点算 zᵢ = ln yᵢ：ln(1.5)=0.405465，ln(2.5)=0.916291，ln(3.5)=1.252763，ln(5.0)=1.609438，ln(7.5)=2.014903。\n求和：<code>Σx = 0+1+2+3+4 = 10</code>，<code>Σx² = 0+1+4+9+16 = 30</code>，<code>Σz ≈ 6.198860</code>，<code>Σxz ≈ 16.309742</code>。" },
      { scene: 1, title: "解线性法方程求斜率 a 与对数截距 b", body: "法方程：① <code>5b + 10a = 6.198860</code>；② <code>10b + 30a = 16.309742</code>。\n• ② − 2×① 消 b：<code>10a = 16.309742 − 12.397720 = 3.912023 (= ln 50)</code> ⇒ <strong>a ≈ 0.391202</strong>\n• 代回 ①：<code>5b = 6.198860 − 3.912023 = 2.286837</code> ⇒ <strong>b ≈ 0.457367</strong>" },
      { scene: 2, title: "防坑关键一步：还原 c = eᵇ！", body: "切记截距 b = ln c，不是 c！\n取指数还原：<strong>c = e^{0.457367} = 315^{1/5}/2 ≈ 1.579909</strong>。\n最终指数拟合曲线：<strong>y ≈ 1.5799 e^{0.3912 x}</strong> ✓！" }
    ],

    /* ---------- 第 7 章：数值积分与 Gauss 求积 (5 题) ---------- */
    "p274-3": [
      { scene: 0, title: "代入 f(x) = 1, x, x² 列 3×3 待定系数方程组", body: "求积公式 <code>∫₀² f(x)dx ≈ C₀f(0) + C₁f(1) + C₂f(2)</code>。\n• f=1：<code>C₀ + C₁ + C₂ = ∫₀² 1 dx = 2</code>\n• f=x：<code>C₁ + 2C₂ = ∫₀² x dx = 2</code>\n• f=x²：<code>C₁ + 4C₂ = ∫₀² x² dx = 8/3</code>" },
      { scene: 1, title: "两行相减秒解 C₂, C₁, C₀（即 Simpson 公式）", body: "• 第 3 式 − 第 2 式：<code>2C₂ = 8/3 − 2 = 2/3 ⇒ </code><strong>C₂ = 1/3</strong>\n• 代回第 2 式：<code>C₁ = 2 − 2/3 = </code><strong>4/3</strong>\n• 代回第 1 式：<code>C₀ = 2 − 4/3 − 1/3 = </code><strong>1/3</strong>" },
      { scene: 2, title: "依次检验 x³ 与 x⁴，锁定代数精度 = 3", body: "• 检 f(x) = x³：精确值 <code>∫₀² x³dx = 4</code>；公式值 = <code>(1/3)(0 + 4×1 + 8) = 4</code> ✓（成立！）\n• 检 f(x) = x⁴：精确值 <code>∫₀² x⁴dx = 32/5 = 6.4</code>；公式值 = <code>(1/3)(0 + 4 + 16) = 20/3 ≈ 6.667</code>，余项 <code>R(x⁴) = −4/15 ≠ 0</code> ✗\n结论：<strong>代数精度 = 3</strong>！" }
    ],
    "p274-4": [
      { scene: 0, title: "代入 1, x, x² 列含导数项 f'(0) 的方程组", body: "公式 <code>∫₀¹ f(x)dx ≈ C₀f(0) + C₁f(1) + B₀f'(0)</code>（注意 f'(0) 仅在 f=x 时为 1，其余为 0！）：\n• f=1：<code>C₀ + C₁ = 1</code>\n• f=x：<code>C₁ + B₀ = 1/2</code>\n• f=x²：<code>C₁ = 1/3</code>" },
      { scene: 1, title: "从下往上三步秒解 C₁, C₀, B₀", body: "• 由第 3 式直接得：<strong>C₁ = 1/3</strong>\n• 代回第 1 式：<code>C₀ = 1 − 1/3 = </code><strong>2/3</strong>\n• 代回第 2 式：<code>B₀ = 1/2 − 1/3 = </code><strong>1/6</strong>" },
      { scene: 2, title: "代入 f(x) = x³ 算余项 R(x³) 并反解 k", body: "• 精确积分：<code>∫₀¹ x³dx = 1/4</code>；公式值：<code>(2/3)·0 + (1/3)·1 + (1/6)·0 = 1/3</code>。\n• 余项：<code>R(x³) = 1/4 − 1/3 = −1/12 ≠ 0</code>（故代数精度 = 2）。\n• 因 <code>(x³)‴ ≡ 6</code>，代入 <code>R(f) = k f‴(ξ)</code> 得 <code>6k = −1/12</code> ⇒ <strong>k = −1/72</strong>！" }
    ],
    "p274-6": [
      { scene: 0, title: "连续求导，在 [1, 2] 上锁定 M₂ 与 M₄", body: "对 f(x) = x ln x 逐阶求导：\n<code>f'(x) = ln x + 1</code> → <code>f''(x) = 1/x</code> → <code>f‴(x) = −1/x²</code> → <code>f⁽⁴⁾(x) = 2/x³</code>。\n两者在 [1, 2] 上均单调递减，最大值都在左端点 x = 1 处：\n<strong>M₂ = 1/1 = 1，M₄ = 2/1³ = 2</strong>。" },
      { scene: 1, title: "复合梯形公式反解等分数 n ≥ 91.29 → 92", body: "误差界（b−a = 1）：<code>|R_T| ≤ [1/(12n²)]·M₂ = 1/(12n²) ≤ 10⁻⁵</code>。\n解得 <code>n² ≥ 10⁵/12 ≈ 8333.33 ⇒ n ≥ 91.2871</code>，向上取整得 <strong>n = 92 等份</strong>！" },
      { scene: 2, title: "复合 Simpson 公式反解等分数 n ≥ 2.89 → 3", body: "教材复合 Simpson（每份含中点）：<code>|R_S| ≤ [1/(2880n⁴)]·M₄ = 2/(2880n⁴) = 1/(1440n⁴) ≤ 10⁻⁵</code>。\n解得 <code>n⁴ ≥ 10⁵/1440 ≈ 69.444 ⇒ n ≥ 2.8868</code>，向上取整仅需 <strong>n = 3 等份（7 个节点）</strong>！" }
    ],
    "p274-9": [
      { scene: 0, title: "算 0~3 阶加权矩 μₖ = 2/(2k + 1)", body: "权函数 <code>ρ(x) = x⁻¹/²</code>，区间 [0, 1]：\n<code>μₖ = ∫₀¹ x^{k−1/2}dx = [x^{k+1/2}/(k+1/2)]₀¹ = 2/(2k+1)</code>。\n逐个代入 k = 0, 1, 2, 3：<strong>μ₀ = 2，μ₁ = 2/3，μ₂ = 2/5，μ₃ = 2/7</strong>。" },
      { scene: 1, title: "用正交条件求 ω₂(x) 与两个 Gauss 节点", body: "设 <code>ω₂(x) = x² + ax + b</code> 与 1, x 带权正交：\n① <code>μ₂ + aμ₁ + bμ₀ = 0 ⇒ 2/5 + (2/3)a + 2b = 0 ⇒ a + 3b = −3/5</code>\n② <code>μ₃ + aμ₂ + bμ₁ = 0 ⇒ 2/7 + (2/5)a + (2/3)b = 0 ⇒ (3/5)a + b = −3/7</code>\n消元解得 <code>a = −6/7, b = 3/35</code>，即 <code>35x² − 30x + 3 = 0</code>。\n求根公式：<strong>x₀,₁ = (15 ∓ 2√30)/35</strong>（约 0.1156 与 0.7416）。" },
      { scene: 2, title: "解权重 A₀, A₁ 并验算 3 次代数精度", body: "令公式对 1, x 精确：<code>A₀ + A₁ = 2</code>，<code>A₀x₀ + A₁x₁ = 2/3</code>。\n利用 <code>x₁ − x₀ = 4√30/35</code> 直接解得：\n<code>A₀ = (2x₁ − 2/3)/(x₁ − x₀) = </code><strong>1 + √30/18 ≈ 1.3043</strong>；<strong>A₁ = 1 − √30/18 ≈ 0.6957</strong>（自动满足 μ₂, μ₃，3 次代数精度 ✓）！" }
    ],
    "p274-10": [
      { scene: 0, title: "区间线性变换 [0, 1] → [−1, 1]（切记 ×1/2）", body: "令 <code>x = (1 + t)/2</code>，则 <code>dx = (1/2)dt</code>。\n两点 Gauss-Legendre 标准节点 <code>t = ∓1/√3</code>，权重均为 1：\n<code>∫₀¹ f(x)dx ≈ (1/2)[f(x₀) + f(x₁)]</code>（前面系数 <strong>(b−a)/2 = 1/2</strong> 绝对不能漏！）。" },
      { scene: 1, title: "映射节点 x₀, x₁ 并代入 f(x) = x²eˣ 求值", body: "• <code>x₀ = (1 − 1/√3)/2 ≈ 0.21132487</code> ⇒ <code>f(x₀) = x₀²e^{x₀} ≈ </code><strong>0.05516688</strong>\n• <code>x₁ = (1 + 1/√3)/2 ≈ 0.78867513</code> ⇒ <code>f(x₁) = x₁²e^{x₁} ≈ </code><strong>1.36871667</strong>" },
      { scene: 2, title: "加权平均求积分并与精确值 e − 2 对比", body: "<code>I ≈ (1/2)(0.05516688 + 1.36871667) = </code><strong>0.71194177</strong>。\n分部积分精确值：<code>[(x²−2x+2)eˣ]₀¹ = e − 2 ≈ 0.71828183</code>，仅算 2 点相对误差就不到 0.89% ✓！" }
    ],

    /* ---------- 第 8 章：常微分方程与考前高频专题 (5 题) ---------- */
    "ch1-stab": [
      { scene: 0, title: "推导递推关系 Iₙ + 5Iₙ₋₁ = 1/n 与初值 I₀", body: "合并积分：<code>Iₙ + 5Iₙ₋₁ = ∫₀¹ [xⁿ + 5xⁿ⁻¹]/(x+5) dx = ∫₀¹ xⁿ⁻¹ dx = [xⁿ/n]₀¹ = 1/n</code>。\n初值：<code>I₀ = ∫₀¹ 1/(x+5) dx = [ln(x+5)]₀¹ = ln(6/5) ≈ 0.18232156</code>（8 位小数舍入误差 |ε₀| ≤ 5×10⁻⁹）。" },
      { scene: 1, title: "正向递推 Iₙ = 1/n − 5Iₙ₋₁：误差每步 × (−5)", body: "每步误差满足 <code>εₙ = −5 εₙ₋₁ = (−5)ⁿ ε₀</code>：\n• I₁ 误差放大 5 倍，I₅ 放大 5⁵ = 3125 倍，到 I₁₄ 放大 5¹⁴ ≈ 6.1×10⁹ 倍！\n结果 <strong>I₁₄ 炸成 19.5794</strong>（真值仅 0.011215），数值严重不稳定！" },
      { scene: 2, title: "反向递推 Iₙ₋₁ = (1/n − Iₙ)/5：误差每步 ÷ 5", body: "反写递推式后，误差传播因子变为 <strong>|−1/5| = 0.2 < 1</strong>！\n随便粗估 <code>I₁₈ = 0</code>（初误差约 0.009），往回推 4 步到 I₁₄ 误差除以 5⁴ = 625 ⇒ <strong>I₁₄ ≈ 0.011215</strong>，倒推到 I₀ 更是 8 位全准 ✓！" }
    ],
    "ch4-steffensen": [
      { scene: 0, title: "从 x₀ = 0.5 连算两步构造三点", body: "不动点方程 <code>x = φ(x) = e⁻ˣ</code>：\n• <code>y₀ = e⁻⁰·⁵ ≈ </code><strong>0.606531</strong>\n• <code>z₀ = e⁻⁰·⁶⁰⁶⁵³¹ ≈ </code><strong>0.545239</strong>" },
      { scene: 1, title: "算一阶差分 Δx₀ 与二阶差分 Δ²x₀，代入得 x₁", body: "• <code>Δx₀ = y₀ − x₀ = 0.606531 − 0.5 = 0.106531</code>\n• <code>Δ²x₀ = z₀ − 2y₀ + x₀ = 0.545239 − 1.213062 + 0.5 = −0.167823</code>\n• 代入 Steffensen 公式：<code>x₁ = 0.5 − (0.106531)² / (−0.167823) = 0.5 + 0.067624 = </code><strong>0.567624</strong>" },
      { scene: 2, title: "再做 1 轮 Steffensen：2 步直达 6 位精确根", body: "以 x₁ = 0.567624 为新起点：<code>y₁ = e⁻⁰·⁵⁶⁷⁶²⁴ = 0.566871</code>，<code>z₁ = e⁻⁰·⁵⁶⁶⁸⁷¹ = 0.567298</code>。\n再代入 Δ² 公式：<strong>x₂ = 0.567143</strong>（与精确根 6 位小数完全一致，免求导却达二阶收敛 ✓）！" }
    ],
    "ch5-gershgorin": [
      { scene: 0, title: "逐行读取圆心 aᵢᵢ 与半径 rᵢ = ∑_{j≠i}|aᵢⱼ|", body: "给定 A = [[4, 1, 0], [1, 0, −1], [1, 1, −4]]：\n• 第 1 行：圆心 4，半径 |1|+|0| = 1 ⇒ <strong>D₁: |z − 4| ≤ 1</strong>（实轴 [3, 5]）\n• 第 2 行：圆心 0，半径 |1|+|−1| = 2 ⇒ <strong>D₂: |z| ≤ 2</strong>（实轴 [−2, 2]）\n• 第 3 行：圆心 −4，半径 |1|+|1| = 2 ⇒ <strong>D₃: |z + 4| ≤ 2</strong>（实轴 [−6, −2]）" },
      { scene: 1, title: "复平面判别连通分支：D₂ 与 D₃ 相切，D₁ 孤立", body: "检查实轴覆盖区间：\n• D₃ = [−6, −2] 与 D₂ = [−2, 2] 在 z = −2 处相切连成 1 个连通分支（2 个圆盘）。\n• D₁ = [3, 5] 与它们隔着 (2, 3) 空隙，<strong>严格孤立</strong>！" },
      { scene: 2, title: "套第二圆盘定理 + 共轭成对推论锁定实特征值", body: "① 由第二圆盘定理：孤立圆盘 D₁ 内恰含 <strong>1 个</strong>特征值；D₂ ∪ D₃ 内恰含 2 个特征值。\n② 因 A 为实矩阵，复特征值必共轭成对出现，单个特征值不可能是复数 ⇒ 必为<strong>实特征值 λ₁ ∈ [3, 5]</strong> ✓！" }
    ],
    "ch8-romberg": [
      { scene: 0, title: "j = 0, 1：算基础梯形并首次 4/3 外推", body: "求 <code>∫₀¹ eˣdx</code>（真值 e − 1 = 1.718281828）：\n• <code>T(0,0) = (1/2)(e⁰ + e¹) = (1 + 2.7182818)/2 = 1.8591409</code>\n• <code>T(1,0) = (1/2)T(0,0) + (1/2)e^{0.5} = 0.9295705 + 0.8243606 = 1.7539311</code>\n• 首次外推（等价 Simpson）：<code>T(1,1) = (4×1.7539311 − 1.8591409)/3 = </code><strong>1.7188612</strong>" },
      { scene: 1, title: "j = 2：二分算 T(2,0)，依次按 4/3 与 16/15 外推", body: "• <code>T(2,0) = (1/2)T(1,0) + (1/4)(e^{0.25}+e^{0.75}) = 1.7272219</code>\n• <code>T(2,1) = (4×1.7272219 − 1.7539311)/3 = 1.7183188</code>\n• 二次外推（等价 Cotes）：<code>T(2,2) = (16×1.7183188 − 1.7188612)/15 = </code><strong>1.7182827</strong>" },
      { scene: 2, title: "j = 3：按 64/63 外推得 T(3,3)（7 位全准！）", body: "• 二分至 n = 8 得 <code>T(3,0) = 1.7205186</code> → <code>T(3,1) = 1.7182824</code> → <code>T(3,2) = 1.7182818</code>\n• 三次外推：<code>T(3,3) = (64×1.7182818 − 1.7182827)/63 = </code><strong>1.7182818</strong>（误差仅 2.8×10⁻⁸，比同节点梯形准 8 万倍 ✓）！" }
    ],
    "ch9-ode-euler": [
      { scene: 0, title: "显式 Euler（1 阶）：只用左端点斜率推进", body: "初值问题 <code>y' = f(x,y) = −y + x + 1</code>，<code>y(0) = 1</code>，步长 <code>h = 0.1</code>。\n• n=0：<code>f(0, 1) = −1 + 0 + 1 = 0 ⇒ y₁ = 1 + 0.1×0 = </code><strong>1.0000</strong>\n• n=1：<code>f(0.1, 1) = −1 + 0.1 + 1 = 0.1 ⇒ y₂ = 1 + 0.1×0.1 = </code><strong>1.0100</strong>（到 x=0.5 得 1.0905，偏离真值 1.1065 达 0.016！）" },
      { scene: 1, title: "改进 Euler（预估-校正，2 阶）：左右斜率取平均", body: "① 预估：<code>ȳ₁ = y₀ + 0.1 f(0, 1) = 1.0000</code>\n② 算右端预估斜率：<code>f(0.1, ȳ₁) = −1 + 0.1 + 1 = 0.1</code>\n③ 校正取平均：<code>y₁ = 1 + (0.1/2)(0 + 0.1) = </code><strong>1.0050</strong>（精确值 1.0048，到 x=0.5 误差仅 0.00055，比 Euler 准 30 倍！）" },
      { scene: 2, title: "梯形法（2 阶隐式）：线性方程直接移项解", body: "列隐式梯形方程：<code>y₁ = y₀ + 0.05[(−y₀ + 0 + 1) + (−y₁ + 0.1 + 1)]</code>。\n把右边 <code>−0.05y₁</code> 移到左边合并：\n<code>1.05 y₁ = 0.95×1 + 0.05×(0 + 0.1 + 2) = 0.95 + 0.105 = 1.055</code>\n解得：<strong>y₁ = 1.055 ÷ 1.05 ≈ 1.0048</strong>（与精确值 1.004837 几乎重合 ✓）！" }
    ]
  };

  class LessonEngine {
    constructor(config) {
      this.chapterId = config.chapterId;
      this.chapterTitle = config.chapterTitle;
      this.chapterSub = config.chapterSub;
      this.nextChapter = config.nextChapter || null; // { label, href }
      this.problems = config.problems; // [{ id, tabLabel, title, intro, examTip?, scenes: [...] }]
      this.currentProbIdx = 0;
      this.currentSceneIdx = 0;
      this.speed = 1.0;
      this.isPlaying = false;
      this.quizMode = false;
      this.ttsOn = false;
      this.runToken = 0;
      this.quizResolver = null;
      this.mastered = this._loadMastered();
      this._mountShell();
      this._bindEvents();
      this._loadFromHash();
    }

    _loadMastered() {
      try {
        return JSON.parse(localStorage.getItem("thu_math_mastered") || "{}");
      } catch { return {}; }
    }
    _saveMastered(probId) {
      this.mastered[`${this.chapterId}:${probId}`] = true;
      try { localStorage.setItem("thu_math_mastered", JSON.stringify(this.mastered)); } catch {}
      this._renderProbTabs();
      this._updateChapProgress();
    }
    _saveLastStudied(prob) {
      try {
        const file = (location.pathname.split("/").pop() || `${this.chapterId}.html`);
        localStorage.setItem("thu_math_last", JSON.stringify({
          chapterId: this.chapterId,
          chapterTitle: this.chapterTitle,
          file,
          probId: prob.id,
          tabLabel: prob.tabLabel
        }));
      } catch {}
    }

    _mountShell() {
      document.body.innerHTML = `
        <svg id="fxLayer"></svg>
        <div id="flyLayer"></div>
        <header class="topbar">
          <div class="top-left">
            <a class="home-link" href="index.html">← 全部章节</a>
            <div class="brand">
              <h1>${this.chapterTitle}<span class="sub">${this.chapterSub}</span></h1>
            </div>
            <span id="chapProgPill" class="chap-progress-pill mono"></span>
          </div>
          <div class="top-controls">
            <button id="glossBtn" class="ctrl-chip" title="大一小白 0 基础术语词典 (G)">小白词典</button>
            <button id="tipBtn" class="ctrl-chip" title="考场速记与防坑 (H)" style="display:none;">考场速记</button>
            <button id="quizBtn" class="ctrl-chip" title="算前暂停自测 (Q)">算前暂停自测：关</button>
            <button id="ttsBtn" class="ctrl-chip" title="语音讲解 (T)">语音讲解：关</button>
            <div class="seg-group" title="倍速 (1 / 2 / 3)">
              <button class="seg-btn" data-spd="0.7">0.7x</button>
              <button class="seg-btn active" data-spd="1">1.0x</button>
              <button class="seg-btn" data-spd="1.5">1.5x</button>
            </div>
          </div>
        </header>
        <div id="examTipPop" class="exam-tip-popover" role="dialog" aria-label="考场速记">
          <div class="exam-tip-head">
            <span>⚡ 考场 5 秒速记 & 防坑要点</span>
            <button id="examTipClose" class="exam-tip-close" title="关闭 (Esc)">×</button>
          </div>
          <div id="examTipBody" class="exam-tip-body"></div>
        </div>
        <div id="glossBackdrop" class="glossary-backdrop" role="dialog" aria-label="大一小白 0 基础术语词典">
          <div class="glossary-modal">
            <div class="glossary-head">
              <div>
                <h2>🌱 大一小白 · 0 基础术语黑话词典</h2>
                <div class="glossary-sub">只需会基础行列式、求导与定积分；点任意词条秒懂“人话 + 直觉 + 公式”</div>
              </div>
              <button id="glossClose" class="exam-tip-close" title="关闭 (Esc)">×</button>
            </div>
            <div class="glossary-search-wrap">
              <input id="glossSearch" class="glossary-search" type="search" placeholder="搜索看不懂的词（如：谱半径、顺序主子式、正交、样条、外推、代数精度）…" />
            </div>
            <div id="glossBody" class="glossary-body"></div>
          </div>
        </div>
        <nav class="prob-bar" id="probBar"></nav>
        <main class="canvas">
          <section class="narration">
            <div class="phase-tag"><span class="phase-dot"></span><span id="phaseLabel">准备</span></div>
            <p id="narrationText" class="narration-text"></p>
          </section>
          <section id="prereqBar" class="prereq-bar hidden" aria-label="大一小白前置说明"></section>
          <section class="visual-stage" id="visualStage"></section>
          <section class="calc-theatre" id="calcTheatre">
            <div class="theatre-tag" id="theatreTag">实时演算</div>
            <div id="theatreBody" class="eq-line mono"></div>
            <div id="microHint" class="micro-hint"></div>
            <button id="quizPrompt" class="quiz-prompt">先自己手算这一步，按 空格 或点击揭晓 →</button>
          </section>
          <section id="stepBoard" class="step-board hidden" aria-label="零跳步完整手算过程"></section>
        </main>
        <footer class="player-dock">
          <div id="scrubber" class="scrubber"></div>
          <div class="transport">
            <div class="transport-btns">
              <button id="prevBtn" class="t-btn" title="上一幕 (←)">⏮</button>
              <button id="playBtn" class="t-btn primary">▶ 播放动画</button>
              <button id="replayBtn" class="t-btn" title="重播本幕 (R)">↺</button>
              <button id="nextBtn" class="t-btn" title="下一幕 (→)">⏭</button>
              <button id="nextProbBtn" class="t-btn next-prob" style="display:none;">下一题 →</button>
              <a id="nextChapBtn" class="t-btn next-chap" style="display:none;" href="#"></a>
            </div>
            <div class="chapter-info">
              <strong id="sceneTitle"></strong>
              <span id="sceneIdx" class="mono"></span>
              <span class="kbd">Space 播放</span>
              <span class="kbd">R 重播</span>
              <span class="kbd">H 速记</span>
            </div>
          </div>
        </footer>
      `;
      this.fxLayer = qs("#fxLayer");
      this.flyLayer = qs("#flyLayer");
      this.probBar = qs("#probBar");
      this.chapProgPill = qs("#chapProgPill");
      this.glossBtn = qs("#glossBtn");
      this.glossBackdrop = qs("#glossBackdrop");
      this.glossSearch = qs("#glossSearch");
      this.glossBody = qs("#glossBody");
      this.prereqBar = qs("#prereqBar");
      this.tipBtn = qs("#tipBtn");
      this.examTipPop = qs("#examTipPop");
      this.examTipBody = qs("#examTipBody");
      this.phaseLabel = qs("#phaseLabel");
      this.narrationText = qs("#narrationText");
      this.visualStage = qs("#visualStage");
      this.calcTheatre = qs("#calcTheatre");
      this.stepBoard = qs("#stepBoard");
      this.theatreTag = qs("#theatreTag");
      this.theatreBody = qs("#theatreBody");
      this.microHint = qs("#microHint");
      this.quizPrompt = qs("#quizPrompt");
      this.scrubber = qs("#scrubber");
      this.playBtn = qs("#playBtn");
      this.prevBtn = qs("#prevBtn");
      this.nextBtn = qs("#nextBtn");
      this.replayBtn = qs("#replayBtn");
      this.nextProbBtn = qs("#nextProbBtn");
      this.nextChapBtn = qs("#nextChapBtn");
      this.sceneTitle = qs("#sceneTitle");
      this.sceneIdx = qs("#sceneIdx");
    }

    _updateChapProgress() {
      const done = this.problems.filter(p => this.mastered[`${this.chapterId}:${p.id}`]).length;
      this.chapProgPill.textContent = `本章已掌握 ${done} / ${this.problems.length}`;
    }

    _toggleTip(forceState) {
      const prob = this.currentProblem();
      if (!prob || !prob.examTip) return;
      const open = typeof forceState === "boolean" ? forceState : !this.examTipPop.classList.contains("show");
      this.examTipPop.classList.toggle("show", open);
      this.tipBtn.classList.toggle("active-violet", open);
    }

    _renderGlossary(query = "", focusId = "") {
      const q = (query || "").trim().toLowerCase();
      const items = BEGINNER_GLOSSARY.filter(g => {
        if (!q) return true;
        return `${g.term} ${g.cat} ${g.plain} ${g.intuition} ${g.formula}`.toLowerCase().includes(q);
      });
      if (!items.length) {
        this.glossBody.innerHTML = `<div style="grid-column:1/-1;text-align:center;color:var(--text-muted);padding:24px;">没搜到相关词条，换个关键词试试（如：行列式、特征值、正交、样条）。</div>`;
        return;
      }
      this.glossBody.innerHTML = items.map(g => `
        <article class="gloss-card ${g.id === focusId ? "focus" : ""}" data-gid="${g.id}">
          <div class="gloss-top">
            <span class="gloss-term">${g.term}</span>
            <span class="gloss-cat">${g.cat}</span>
          </div>
          <div class="gloss-plain">${g.plain}</div>
          <div class="gloss-intuition">💡 ${g.intuition}</div>
          <div class="gloss-formula mono">${g.formula}</div>
        </article>
      `).join("");
      if (focusId) {
        requestAnimationFrame(() => {
          const target = this.glossBody.querySelector(`[data-gid="${focusId}"]`);
          if (target) target.scrollIntoView({ behavior: "smooth", block: "center" });
        });
      }
    }

    _openGlossary(focusId = "") {
      this._toggleTip(false);
      this.glossSearch.value = "";
      this._renderGlossary("", focusId);
      this.glossBackdrop.classList.add("show");
      this.glossBtn.classList.add("active-sky");
    }

    _closeGlossary() {
      this.glossBackdrop.classList.remove("show");
      this.glossBtn.classList.remove("active-sky");
    }

    _renderStepBoard(prob) {
      if (!this.stepBoard) return;
      const steps = DETAILED_STEPS[prob.id];
      if (!steps || !steps.length) {
        this.stepBoard.classList.add("hidden");
        this.stepBoard.innerHTML = "";
        return;
      }
      this.stepBoard.classList.remove("hidden");
      const collapsed = this.stepBoard.classList.contains("collapsed");
      this.stepBoard.innerHTML = `
        <div class="step-board-head">
          <div class="step-board-title">
            <span>📝 零跳步完整手算过程（与上方动画同步）</span>
            <span class="step-board-sub">点击任意步骤可直接跳播对应动画幕</span>
          </div>
          <button id="stepToggleBtn" class="step-toggle-btn" type="button">${collapsed ? "展开详细步骤 ▾" : "收起步骤 ▴"}</button>
        </div>
        <div class="step-list">
          ${steps.map((st, idx) => `
            <div class="step-item" data-step-idx="${idx}" data-scene="${st.scene}">
              <div class="step-num">步骤 ${idx + 1}</div>
              <div class="step-content">
                <div class="step-heading">${st.title}</div>
                <div class="step-math">${st.body}</div>
              </div>
            </div>
          `).join("")}
        </div>
      `;
      const toggleBtn = qs("#stepToggleBtn", this.stepBoard);
      if (toggleBtn) {
        toggleBtn.onclick = () => {
          const isCollapsed = this.stepBoard.classList.toggle("collapsed");
          toggleBtn.textContent = isCollapsed ? "展开详细步骤 ▾" : "收起步骤 ▴";
        };
      }
      qsa(".step-item", this.stepBoard).forEach(item => {
        item.onclick = () => {
          const scIdx = parseInt(item.dataset.scene, 10) || 0;
          this.playFrom(scIdx, false);
        };
      });
      this._highlightStep(this.currentSceneIdx);
    }

    _highlightStep(sceneIdx) {
      if (!this.stepBoard) return;
      qsa(".step-item", this.stepBoard).forEach(item => {
        const match = parseInt(item.dataset.scene, 10) === sceneIdx;
        item.classList.toggle("active", match);
      });
    }

    _renderPrereqBar(prob) {
      const info = PROB_PREREQS[prob.id];
      if (!info) {
        this.prereqBar.classList.add("hidden");
        return;
      }
      const chips = (info.terms || [])
        .map(id => GLOSSARY_BY_ID[id])
        .filter(Boolean)
        .map(g => `<button class="term-chip" data-gid="${g.id}" title="点击看大白话解释">? ${g.term}</button>`)
        .join("");
      this.prereqBar.innerHTML = `
        <span class="prereq-badge">🌱 小白先看：</span>
        <span class="prereq-goal">${info.goal}</span>
        ${chips ? `<span class="term-chips">${chips}</span>` : ""}
      `;
      this.prereqBar.classList.remove("hidden");
      this.prereqBar.querySelectorAll(".term-chip").forEach(btn => {
        btn.onclick = () => this._openGlossary(btn.dataset.gid);
      });
    }

    _bindEvents() {
      this.playBtn.onclick = () => {
        if (this.quizResolver) { this.quizResolver(); return; }
        if (this.isPlaying) {
          this.isPlaying = false;
          this.stopRun();
          this._updatePlayBtn();
        } else {
          const scenes = this.currentProblem().scenes;
          const start = this.currentSceneIdx === scenes.length - 1 ? 0 : this.currentSceneIdx;
          this.playFrom(start, true);
        }
      };
      this.prevBtn.onclick = () => { if (this.currentSceneIdx > 0) this.playFrom(this.currentSceneIdx - 1, false); };
      this.nextBtn.onclick = () => {
        const scenes = this.currentProblem().scenes;
        if (this.currentSceneIdx < scenes.length - 1) this.playFrom(this.currentSceneIdx + 1, false);
      };
      this.replayBtn.onclick = () => this.playFrom(this.currentSceneIdx, false);
      this.nextProbBtn.onclick = () => {
        if (this.currentProbIdx < this.problems.length - 1) {
          this.selectProblem(this.currentProbIdx + 1, true);
        }
      };
      this.quizPrompt.onclick = () => { if (this.quizResolver) this.quizResolver(); };
      this.tipBtn.onclick = (e) => { e.stopPropagation(); this._toggleTip(); };
      qs("#examTipClose").onclick = () => this._toggleTip(false);
      this.glossBtn.onclick = () => {
        if (this.glossBackdrop.classList.contains("show")) this._closeGlossary();
        else this._openGlossary();
      };
      qs("#glossClose").onclick = () => this._closeGlossary();
      this.glossBackdrop.onclick = (e) => { if (e.target === this.glossBackdrop) this._closeGlossary(); };
      this.glossSearch.addEventListener("input", (e) => this._renderGlossary(e.target.value));
      document.addEventListener("click", (e) => {
        if (this.examTipPop.classList.contains("show") && !this.examTipPop.contains(e.target) && e.target !== this.tipBtn) {
          this._toggleTip(false);
        }
      });

      qs("#quizBtn").onclick = (e) => {
        this.quizMode = !this.quizMode;
        e.currentTarget.classList.toggle("active-amber", this.quizMode);
        e.currentTarget.textContent = `算前暂停自测：${this.quizMode ? "开" : "关"}`;
        if (!this.quizMode && this.quizResolver) this.quizResolver();
      };
      qs("#ttsBtn").onclick = (e) => {
        this.ttsOn = !this.ttsOn;
        e.currentTarget.classList.toggle("active-sky", this.ttsOn);
        e.currentTarget.textContent = `语音讲解：${this.ttsOn ? "开" : "关"}`;
        if (!this.ttsOn && "speechSynthesis" in window) window.speechSynthesis.cancel();
      };
      const setSpeed = (val) => {
        this.speed = val;
        qsa(".seg-btn").forEach(b => b.classList.toggle("active", parseFloat(b.dataset.spd) === val));
      };
      qsa(".seg-btn").forEach(btn => {
        btn.onclick = () => setSpeed(parseFloat(btn.dataset.spd));
      });

      document.addEventListener("keydown", (e) => {
        if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA")) return;
        if (e.code === "Space") {
          e.preventDefault();
          if (this.quizResolver) this.quizResolver();
          else this.playBtn.click();
        } else if (e.code === "ArrowRight") {
          e.preventDefault();
          const scenes = this.currentProblem().scenes;
          if (this.currentSceneIdx < scenes.length - 1) this.playFrom(this.currentSceneIdx + 1, false);
        } else if (e.code === "ArrowLeft") {
          e.preventDefault();
          if (this.currentSceneIdx > 0) this.playFrom(this.currentSceneIdx - 1, false);
        } else if (e.key === "r" || e.key === "R") {
          e.preventDefault();
          this.playFrom(this.currentSceneIdx, false);
        } else if (e.key === "q" || e.key === "Q") {
          qs("#quizBtn").click();
        } else if (e.key === "t" || e.key === "T") {
          qs("#ttsBtn").click();
        } else if (e.key === "h" || e.key === "H") {
          this._toggleTip();
        } else if (e.key === "g" || e.key === "G") {
          if (this.glossBackdrop.classList.contains("show")) this._closeGlossary();
          else this._openGlossary();
        } else if (e.key === "Escape") {
          this._toggleTip(false);
          this._closeGlossary();
        } else if (e.key === "1") {
          setSpeed(0.7);
        } else if (e.key === "2") {
          setSpeed(1);
        } else if (e.key === "3") {
          setSpeed(1.5);
        } else if (e.key === "[" && this.currentProbIdx > 0) {
          this.selectProblem(this.currentProbIdx - 1, false);
        } else if (e.key === "]" && this.currentProbIdx < this.problems.length - 1) {
          this.selectProblem(this.currentProbIdx + 1, false);
        }
      });
      window.addEventListener("hashchange", () => this._loadFromHash());
    }

    _loadFromHash() {
      const hash = (location.hash || "").replace("#", "");
      let idx = 0;
      if (hash) {
        const found = this.problems.findIndex(p => p.id === hash);
        if (found >= 0) idx = found;
      }
      this.selectProblem(idx, false);
    }

    currentProblem() { return this.problems[this.currentProbIdx]; }

    _renderProbTabs() {
      this.probBar.innerHTML = "";
      this.problems.forEach((p, i) => {
        const btn = document.createElement("button");
        const isDone = !!this.mastered[`${this.chapterId}:${p.id}`];
        btn.className = "prob-tab" + (i === this.currentProbIdx ? " active" : "") + (isDone ? " mastered" : "");
        btn.innerHTML = `<span class="done-dot"></span><span>${p.tabLabel}</span>`;
        btn.onclick = () => this.selectProblem(i, false);
        this.probBar.appendChild(btn);
        if (i === this.currentProbIdx) {
          requestAnimationFrame(() => btn.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" }));
        }
      });
    }

    selectProblem(idx, autoPlay = false) {
      this.stopRun();
      this.isPlaying = false;
      this.currentProbIdx = Math.max(0, Math.min(this.problems.length - 1, idx));
      this.currentSceneIdx = 0;
      const prob = this.currentProblem();
      if (location.hash !== `#${prob.id}`) {
        history.replaceState(null, "", `#${prob.id}`);
      }
      this._saveLastStudied(prob);
      this._renderProbTabs();
      this._updateChapProgress();
      this._toggleTip(false);
      this._closeGlossary();
      this._renderPrereqBar(prob);
      this._renderStepBoard(prob);
      if (prob.examTip) {
        this.tipBtn.style.display = "inline-flex";
        this.examTipBody.innerHTML = prob.examTip;
      } else {
        this.tipBtn.style.display = "none";
      }
      this.clearFX();
      this.visualStage.innerHTML = "";
      this.theatreBody.innerHTML = "";
      this.setHint("");
      if (prob.initStage) prob.initStage(this);
      prob.scenes[0].setup && prob.scenes[0].setup(this);
      this.phaseLabel.textContent = prob.scenes[0].phase || prob.tabLabel;
      this.narrate(prob.intro || `点击下方 <span class="c-amber">播放动画</span>，一步步看清 ${prob.title} 的完整手算流程。`);
      this.theatreTag.textContent = prob.title;
      this.theatreBody.innerHTML = prob.introEq || `<span class="math-token t-plain" style="font-size:15px;color:#94a3b8;">按 Space 或点击播放，动画实时演算每一步数值来源</span>`;
      this._renderScrubber();
      this._updatePlayBtn();
      this.nextProbBtn.style.display = "none";
      this.nextChapBtn.style.display = "none";
      if (autoPlay) this.playFrom(0, true);
    }

    _renderScrubber() {
      const scenes = this.currentProblem().scenes;
      this.scrubber.innerHTML = "";
      scenes.forEach((sc, i) => {
        const seg = document.createElement("div");
        seg.className = "scrub-seg" + (i === this.currentSceneIdx ? " active" : i < this.currentSceneIdx ? " done" : "");
        seg.title = sc.title;
        seg.onclick = () => this.playFrom(i, this.isPlaying);
        this.scrubber.appendChild(seg);
      });
      this.sceneTitle.textContent = scenes[this.currentSceneIdx].title;
      this.sceneIdx.textContent = `${this.currentSceneIdx + 1} / ${scenes.length}`;
      this.prevBtn.disabled = this.currentSceneIdx === 0;
      this.nextBtn.disabled = this.currentSceneIdx === scenes.length - 1;
    }

    _updatePlayBtn() {
      const scenes = this.currentProblem().scenes;
      this.calcTheatre.classList.toggle("is-playing", this.isPlaying);
      this.playBtn.textContent = this.isPlaying
        ? "⏸ 暂停"
        : (this.currentSceneIdx === scenes.length - 1 ? "↺ 重看本题" : "▶ 播放动画");
    }

    stopRun() {
      this.runToken++;
      this.flyLayer.innerHTML = "";
      this.quizPrompt.classList.remove("show");
      this.quizResolver = null;
      this.calcTheatre.classList.remove("is-playing");
      if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    }

    async playFrom(idx, continuous) {
      this.stopRun();
      const token = this.runToken;
      this.isPlaying = continuous;
      this._updatePlayBtn();
      this.nextProbBtn.style.display = "none";
      this.nextChapBtn.style.display = "none";
      const prob = this.currentProblem();
      const scenes = prob.scenes;

      for (let i = idx; i < scenes.length; i++) {
        if (token !== this.runToken) return;
        this.currentSceneIdx = i;
        const sc = scenes[i];
        this.phaseLabel.textContent = sc.phase || prob.tabLabel;
        this._renderScrubber();
        this.clearFX();
        if (sc.setup) sc.setup(this);
        try {
          await sc.run(this, token);
        } catch (e) {
          if (e === "CANCELLED") return;
          throw e;
        }
        if (i === scenes.length - 1) {
          this._saveMastered(prob.id);
          if (this.currentProbIdx < this.problems.length - 1) {
            this.nextProbBtn.style.display = "inline-flex";
          } else if (this.nextChapter) {
            this.nextChapBtn.textContent = this.nextChapter.label;
            this.nextChapBtn.href = this.nextChapter.href;
            this.nextChapBtn.style.display = "inline-flex";
          }
        }
        if (!continuous) {
          this.isPlaying = false;
          this._updatePlayBtn();
          return;
        }
      }
      this.isPlaying = false;
      this._updatePlayBtn();
    }

    /* ================= Public Helpers for Lessons ================= */
    clearFX() {
      this.fxLayer.innerHTML = "";
      qsa(".m-cell, .data-table td", this.visualStage).forEach(c => {
        c.classList.remove("hl-amber", "hl-sky", "hl-rose", "hl-emerald", "hl-violet", "dim");
      });
      qsa(".dock-slot", this.visualStage).forEach(s => s.classList.remove("pulse"));
    }

    narrate(html) {
      this.narrationText.innerHTML = html;
      if (this.ttsOn && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
        const d = document.createElement("div");
        d.innerHTML = html;
        const u = new SpeechSynthesisUtterance(d.textContent);
        u.lang = "zh-CN";
        u.rate = Math.min(1.45, Math.max(0.8, this.speed * 1.05));
        window.speechSynthesis.speak(u);
      }
    }

    setTheatre(tag, bodyHtml, hintHtml = "") {
      this.theatreTag.textContent = tag;
      this.theatreBody.innerHTML = bodyHtml;
      this.microHint.innerHTML = hintHtml;
    }

    setHint(html = "") { this.microHint.innerHTML = html; }

    sleep(ms, token) {
      return new Promise((resolve, reject) => {
        setTimeout(() => {
          if (token !== this.runToken) reject("CANCELLED");
          else resolve();
        }, ms / this.speed);
      });
    }

    pauseQuiz(token) {
      if (!this.quizMode) return Promise.resolve();
      return new Promise((resolve, reject) => {
        this.quizPrompt.classList.add("show");
        this.quizResolver = () => {
          this.quizPrompt.classList.remove("show");
          this.quizResolver = null;
          if (token !== this.runToken) reject("CANCELLED");
          else resolve();
        };
      });
    }

    async fly(fromEl, toEl, text, theme = "amber", token) {
      if (!fromEl || !toEl) return;
      const themes = {
        amber:   { bg: "#452c08", fg: "#fde68a", bd: "#f59e0b" },
        sky:     { bg: "#0c2d48", fg: "#bae6fd", bd: "#38bdf8" },
        rose:    { bg: "#4c1220", fg: "#fecdd3", bd: "#fb7185" },
        emerald: { bg: "#083324", fg: "#a7f3d0", bd: "#34d399" },
        violet:  { bg: "#2e1065", fg: "#ddd6fe", bd: "#a78bfa" }
      };
      const st = themes[theme] || themes.amber;
      const a = fromEl.getBoundingClientRect();
      const b = toEl.getBoundingClientRect();
      const p = document.createElement("div");
      p.className = "fly-pill mono";
      p.textContent = text;
      p.style.background = st.bg;
      p.style.color = st.fg;
      p.style.border = `1.5px solid ${st.bd}`;
      p.style.left = `${a.left + a.width / 2}px`;
      p.style.top = `${a.top + a.height / 2}px`;
      p.style.transitionDuration = `${0.46 / this.speed}s`;
      this.flyLayer.appendChild(p);
      p.getBoundingClientRect();
      p.style.left = `${b.left + b.width / 2}px`;
      p.style.top = `${b.top + b.height / 2}px`;
      await this.sleep(480, token);
      p.style.opacity = "0";
      await this.sleep(120, token);
      p.remove();
    }

    connect(elA, elB, color = "#38bdf8", curve = -22) {
      if (!elA || !elB) return null;
      const a = elA.getBoundingClientRect();
      const b = elB.getBoundingClientRect();
      const x1 = a.left + a.width / 2, y1 = a.top + a.height / 2;
      const x2 = b.left + b.width / 2, y2 = b.top + b.height / 2;
      const mx = (x1 + x2) / 2 + curve;
      const my = (y1 + y2) / 2 + curve * 0.35;
      const path = document.createElementNS(NS, "path");
      path.setAttribute("class", "fx-conn-line");
      path.setAttribute("d", `M ${x1} ${y1} Q ${mx} ${my} ${x2} ${y2}`);
      path.setAttribute("fill", "none");
      path.setAttribute("stroke", color);
      path.setAttribute("stroke-width", "2.1");
      path.setAttribute("stroke-dasharray", "5 4");
      path.setAttribute("opacity", "0.82");
      this.fxLayer.appendChild(path);
      return path;
    }

    drawBoxAround(elements, color = "#f59e0b") {
      if (!elements || !elements.length) return null;
      let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
      elements.forEach(el => {
        const r = el.getBoundingClientRect();
        minX = Math.min(minX, r.left); minY = Math.min(minY, r.top);
        maxX = Math.max(maxX, r.right); maxY = Math.max(maxY, r.bottom);
      });
      const pad = 5;
      const rect = document.createElementNS(NS, "rect");
      rect.setAttribute("class", "fx-box-rect");
      rect.setAttribute("x", minX - pad);
      rect.setAttribute("y", minY - pad);
      rect.setAttribute("width", maxX - minX + pad * 2);
      rect.setAttribute("height", maxY - minY + pad * 2);
      rect.setAttribute("rx", "12");
      rect.setAttribute("fill", "none");
      rect.setAttribute("stroke", color);
      rect.setAttribute("stroke-width", "2.4");
      rect.style.filter = `drop-shadow(0 0 8px ${color}66)`;
      this.fxLayer.appendChild(rect);
      return rect;
    }

    async animateRounding(container, rawStr, finalStr, token) {
      const parts = splitFiveSig(rawStr);
      if (!parts) {
        container.innerHTML = `<span class="math-token t-emerald">${finalStr}</span>`;
        await this.sleep(360, token);
        return;
      }
      const carry = parseInt(parts.sixth, 10) >= 5;
      container.innerHTML = `
        <span class="round-scope">
          <span class="rs-kept">${parts.kept}</span><span class="rs-sixth">${parts.sixth}</span><span class="rs-tail">${parts.tail}</span>
        </span>
      `;
      this.setHint(`<span class="micro-badge">取 5 位有效数字</span> 第 6 位 ${parts.sixth}（${carry ? "≥5 进 1" : "<5 舍去"}）→ ${finalStr}`);
      await this.sleep(760, token);
      const sc = container.querySelector(".round-scope");
      if (sc) sc.classList.add("sliced");
      await this.sleep(300, token);
      container.innerHTML = `<span class="math-token t-emerald">${finalStr}</span>`;
      await this.sleep(300, token);
    }

    /* Build a clean matrix card HTML */
    matrixHTML({ id, title, data, size = "", augCol = -1 }) {
      const rows = data.length;
      const cols = data[0].length;
      const colSpec = [];
      for (let c = 0; c < cols; c++) {
        if (c === augCol) colSpec.push("10px");
        colSpec.push("auto");
      }
      let cells = "";
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          if (c === augCol) cells += `<div class="aug-sep"></div>`;
          const val = data[r][c];
          const cls = val === "" ? "empty" : (val === "0" ? "zero" : "");
          cells += `<div class="m-cell mono ${size} ${cls}" id="${id}-${r}-${c}">${val === "" ? "·" : val}</div>`;
        }
      }
      return `
        <div class="mat-card">
          ${title ? `<div class="mat-title">${title}</div>` : ""}
          <div class="mat-shell">
            <div class="mat-grid" style="grid-template-columns:${colSpec.join(" ")}">${cells}</div>
          </div>
        </div>
      `;
    }

    setCell(id, r, c, val, hl = "hl-emerald") {
      const el = qs(`#${id}-${r}-${c}`);
      if (!el) return null;
      el.textContent = val;
      el.classList.remove("empty", "zero", "hl-amber", "hl-sky", "hl-rose", "hl-emerald", "hl-violet");
      if (val === "0") el.classList.add("zero");
      if (hl) el.classList.add(hl);
      return el;
    }

    cell(id, r, c) { return qs(`#${id}-${r}-${c}`); }

    /* Create crisp coordinate SVG plot with smooth draw-in animations */
    createPlot({ width = 480, height = 240, xMin, xMax, yMin, yMax, title = "" }) {
      const self = this;
      const pad = { l: 38, r: 16, t: 14, b: 28 };
      const iw = width - pad.l - pad.r;
      const ih = height - pad.t - pad.b;
      const sx = x => pad.l + ((x - xMin) / (xMax - xMin)) * iw;
      const sy = y => pad.t + ih - ((y - yMin) / (yMax - yMin)) * ih;

      const card = document.createElement("div");
      card.className = "plot-card";
      if (title) {
        const t = document.createElement("div");
        t.className = "mat-title";
        t.textContent = title;
        card.appendChild(t);
      }
      const svg = document.createElementNS(NS, "svg");
      svg.setAttribute("class", "plot-svg");
      svg.setAttribute("width", width);
      svg.setAttribute("height", height);
      svg.setAttribute("viewBox", `0 0 ${width} ${height}`);

      // Grid & axes
      const gGrid = document.createElementNS(NS, "g");
      const xStep = (xMax - xMin) / 4;
      const yStep = (yMax - yMin) / 4;
      for (let i = 0; i <= 4; i++) {
        const xv = xMin + i * xStep;
        const px = sx(xv);
        const l = document.createElementNS(NS, "line");
        l.setAttribute("x1", px); l.setAttribute("x2", px);
        l.setAttribute("y1", pad.t); l.setAttribute("y2", pad.t + ih);
        l.setAttribute("stroke", "rgba(148,163,184,0.1)");
        gGrid.appendChild(l);

        const txt = document.createElementNS(NS, "text");
        txt.setAttribute("x", px); txt.setAttribute("y", height - 7);
        txt.setAttribute("fill", "#64748b"); txt.setAttribute("font-size", "10.5");
        txt.setAttribute("text-anchor", "middle");
        txt.textContent = Number(xv.toFixed(2));
        gGrid.appendChild(txt);

        const yv = yMin + i * yStep;
        const py = sy(yv);
        const hl = document.createElementNS(NS, "line");
        hl.setAttribute("x1", pad.l); hl.setAttribute("x2", pad.l + iw);
        hl.setAttribute("y1", py); hl.setAttribute("y2", py);
        hl.setAttribute("stroke", "rgba(148,163,184,0.1)");
        gGrid.appendChild(hl);

        const ytxt = document.createElementNS(NS, "text");
        ytxt.setAttribute("x", pad.l - 6); ytxt.setAttribute("y", py + 3.5);
        ytxt.setAttribute("fill", "#64748b"); ytxt.setAttribute("font-size", "10.5");
        ytxt.setAttribute("text-anchor", "end");
        ytxt.textContent = Number(yv.toFixed(2));
        gGrid.appendChild(ytxt);
      }
      if (yMin <= 0 && yMax >= 0) {
        const l = document.createElementNS(NS, "line");
        l.setAttribute("x1", pad.l); l.setAttribute("x2", pad.l + iw);
        l.setAttribute("y1", sy(0)); l.setAttribute("y2", sy(0));
        l.setAttribute("stroke", "rgba(226,232,240,0.42)"); l.setAttribute("stroke-width", "1.3");
        gGrid.appendChild(l);
      }
      if (xMin <= 0 && xMax >= 0) {
        const l = document.createElementNS(NS, "line");
        l.setAttribute("x1", sx(0)); l.setAttribute("x2", sx(0));
        l.setAttribute("y1", pad.t); l.setAttribute("y2", pad.t + ih);
        l.setAttribute("stroke", "rgba(226,232,240,0.42)"); l.setAttribute("stroke-width", "1.3");
        gGrid.appendChild(l);
      }
      svg.appendChild(gGrid);
      const gData = document.createElementNS(NS, "g");
      svg.appendChild(gData);
      card.appendChild(svg);

      function animateStroke(el, dash) {
        if (dash) return;
        requestAnimationFrame(() => {
          try {
            const len = el.getTotalLength();
            if (!len || !isFinite(len)) return;
            el.style.strokeDasharray = `${len}`;
            el.style.strokeDashoffset = `${len}`;
            el.getBoundingClientRect();
            el.style.transition = `stroke-dashoffset ${(0.52 / self.speed).toFixed(2)}s cubic-bezier(0.22, 1, 0.36, 1)`;
            el.style.strokeDashoffset = "0";
          } catch {}
        });
      }

      const api = {
        el: card, svg, g: gData, sx, sy,
        addCurve(fn, color = "#38bdf8", widthPx = 2.4, dash = "", samples = 140, x0 = xMin, x1 = xMax, animate = true) {
          let d = "";
          let penDown = false;
          for (let i = 0; i <= samples; i++) {
            const x = x0 + (i / samples) * (x1 - x0);
            const y = fn(x);
            if (!isFinite(y) || y < yMin - (yMax - yMin) * 0.5 || y > yMax + (yMax - yMin) * 0.5) {
              penDown = false; continue;
            }
            const px = sx(x).toFixed(1), py = sy(Math.max(yMin, Math.min(yMax, y))).toFixed(1);
            d += (penDown ? "L" : "M") + `${px} ${py} `;
            penDown = true;
          }
          const path = document.createElementNS(NS, "path");
          path.setAttribute("d", d);
          path.setAttribute("fill", "none");
          path.setAttribute("stroke", color);
          path.setAttribute("stroke-width", widthPx);
          path.setAttribute("stroke-linecap", "round");
          if (dash) path.setAttribute("stroke-dasharray", dash);
          gData.appendChild(path);
          if (animate) animateStroke(path, dash);
          return path;
        },
        addLine(x1, y1, x2, y2, color = "#f59e0b", widthPx = 1.8, dash = "", animate = true) {
          const l = document.createElementNS(NS, "line");
          l.setAttribute("x1", sx(x1)); l.setAttribute("y1", sy(y1));
          l.setAttribute("x2", sx(x2)); l.setAttribute("y2", sy(y2));
          l.setAttribute("stroke", color); l.setAttribute("stroke-width", widthPx);
          l.setAttribute("stroke-linecap", "round");
          if (dash) l.setAttribute("stroke-dasharray", dash);
          gData.appendChild(l);
          if (animate) animateStroke(l, dash);
          return l;
        },
        addDot(x, y, color = "#34d399", r = 4.5, label = "", dy = -9) {
          const c = document.createElementNS(NS, "circle");
          c.setAttribute("class", "plot-dot-pop");
          c.setAttribute("cx", sx(x)); c.setAttribute("cy", sy(y));
          c.setAttribute("r", r); c.setAttribute("fill", color);
          c.setAttribute("stroke", "#050810"); c.setAttribute("stroke-width", "1.5");
          gData.appendChild(c);
          if (label) {
            const t = document.createElementNS(NS, "text");
            t.setAttribute("x", sx(x)); t.setAttribute("y", sy(y) + dy);
            t.setAttribute("fill", color); t.setAttribute("font-size", "11.5");
            t.setAttribute("font-weight", "700"); t.setAttribute("text-anchor", "middle");
            t.textContent = label;
            gData.appendChild(t);
          }
          return c;
        },
        addLabel(x, y, text, color = "#e2e8f0") {
          const t = document.createElementNS(NS, "text");
          t.setAttribute("x", sx(x)); t.setAttribute("y", sy(y));
          t.setAttribute("fill", color); t.setAttribute("font-size", "11.5");
          t.setAttribute("font-weight", "600");
          t.textContent = text;
          gData.appendChild(t);
          return t;
        }
      };
      return api;
    }
  }

  global.LessonEngine = LessonEngine;
})(window);
