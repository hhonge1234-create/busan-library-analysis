"""기말 발표 덱(docs/final)에 들어가는 숫자를 한 번에 계산한다.

사용법: python3 analysis/make_final_assets.py docs/final/data.js
"""
import json
import sys

import numpy as np
import pandas as pd
from sklearn.ensemble import HistGradientBoostingRegressor
from sklearn.metrics import roc_auc_score
from sklearn.model_selection import GroupShuffleSplit

DL = '/Users/honghyeon-a/Downloads/'
BASE = DL + '부산도서관 장서 대출목록 (2025년 12월).csv'
NEXT = DL + '부산도서관 장서 대출목록 (2026년 09월).csv'
STAT = DL + '2026%EB%85%84%28%2725%EB%85%84%20%EC%8B%A4%EC%A0%81%29%20%EA%B3%B5%EA%B3%B5%EB%8F%84%EC%84%9C%EA%B4%80%20%ED%86%B5%EA%B3%84%EC%A1%B0%EC%82%AC%20%EA%B2%B0%EA%B3%BC%28261002%29.xlsx'
KDC = {'0': '총류', '1': '철학', '2': '종교', '3': '사회과학', '4': '자연과학', '5': '기술과학', '6': '예술', '7': '언어', '8': '문학', '9': '역사'}
RD = {'0': '교양', '1': '실용', '4': '청소년', '7': '아동', '9': '전문'}


def load(p):
    x = pd.read_csv(p, encoding='utf-8-sig', dtype=str)
    x['L'] = pd.to_numeric(x['대출건수'], errors='coerce').fillna(0).astype(int)
    x['reg'] = pd.to_datetime(x['등록일자'], errors='coerce')
    k = x[['ISBN', '도서명', '권']].fillna('').agg('|'.join, axis=1)
    x['key'] = k
    x['rk'] = k + '|' + x['reg'].dt.strftime('%Y-%m-%d')
    x['rk'] = x['rk'] + '#' + x.groupby('rk').cumcount().astype(str)
    return x


a = load(BASE)
b = load(NEXT)[['rk', 'L']].rename(columns={'L': 'L2'})
a = a.merge(b, on='rk', how='left')
a['y'] = (a['L2'] - a['L']).clip(lower=0).fillna(0)          # 최근 약 9개월 대출
a['pub'] = pd.to_numeric(a['발행년도'].str.extract(r'(\d{4})')[0], errors='coerce')
a.loc[(a.pub < 1900) | (a.pub > 2025), 'pub'] = np.nan
a['months'] = ((pd.Timestamp('2025-12-31') - a.reg).dt.days / 30.44).clip(lower=0.5)
a['n'] = a.groupby('key')['key'].transform('size')
D = {}

# ---- 슬라이드 2: 쏠림 ----
N = len(a)
s = np.sort(a['y'].values)[::-1]
book = a.groupby('key').agg(n=('y', 'size'), y=('y', 'sum'), title=('도서명', 'first'))
hot = book[(book.n == 1) & (book.y >= 12)]
D['books'] = int(N)
D['idle9'] = float((a['y'] == 0).mean())
D['top10'] = float(s[:int(N * 0.1)].sum() / s.sum())
_asc = np.sort(a['y'].values)
_cum = np.cumsum(_asc) / _asc.sum()
D['lorenz'] = [float(_cum[min(int(N * q / 100), N - 1)]) if q else 0.0 for q in range(101)]   # 보고서 그림 3-a와 같은 곡선
_desc = _asc[::-1]
D['tail'] = [float(c.mean()) for c in np.array_split(_desc, 200)]   # 많이 빌려진 순서 200구간(0.5%씩)의 권당 대출
D['loans9'] = int(a['y'].sum())
D['hot'] = int(len(hot))
D['hot_mean'] = float(hot.y.mean())               # 인기 책 1종의 9개월 대출 평균
D['hot_examples'] = list(dict.fromkeys(t.strip(' .') for t in hot.sort_values('y', ascending=False)['title'].head(30)))[:6]

# ---- 슬라이드 3: 복본 여러 권 산 인기 신간의 감소 ----
new = a[(a.reg.dt.year - a.pub).between(0, 1) & (a.reg.dt.year <= 2024) & a.pub.between(2021, 2024) & (a.n >= 3) & a['L2'].notna()]
g = new.groupby(2025 - new.pub).agg(per=('y', 'mean'), idle=('y', lambda v: (v == 0).mean()), copies=('y', 'size'))
slope, inter = np.polyfit(g.index, np.log(g['per'].values), 1)
D['decay'] = [{'age': int(k), 'per': float(r.per), 'idle': float(r.idle), 'copies': int(r.copies)} for k, r in g.iterrows()]
D['decay_rate'] = float(1 - np.exp(slope))
D['half_life'] = float(np.log(2) / -slope)
ex = new.groupby('key').agg(title=('도서명', 'first'), n=('y', 'size'), L=('L', 'sum'), y=('y', 'sum'), pub=('pub', 'first'))
want = ['미드나잇 라이브러리', '선량한 차별주의자', '불편한 편의점']
D['examples'] = []
for w in want:
    m = a[a['도서명'].str.replace(' ', '').str.startswith(w.replace(' ', '')) & (a.n >= 4)]
    if len(m):
        k = m.groupby('key').size().idxmax()
        mm = a[a.key == k]
        D['examples'].append({'title': w, 'copies': int(len(mm)), 'pub': int(mm.pub.iloc[0]),
                              'per_total': float(mm.L.sum() / len(mm)), 'per_recent': float(mm.y.sum() / len(mm))})

# ---- 슬라이드 4: 도서관 통계 ----
st = pd.read_excel(STAT, sheet_name='원자료_분석용')
R = st[st['도서관명'].astype(str).str.replace(' ', '') == '부산도서관'].iloc[0]
num = lambda c: float(pd.to_numeric(R[c], errors='coerce'))
stock = num('국내서_합계') + num('국외서_합계')
D['stat'] = {'stock': stock, 'buy': num('연간증가자료_도서자료_구입'), 'donate': num('연간증가자료_도서자료_기증'),
             'weed': num('연간제적자료_도서자료'), 'budget_2025': num('2025년도 결산액_자료구입비_금액(천원)') * 1000,
             'local': num('지역자료'), 'ill_given': num('상호대차의뢰 및 제공책수_제공'),
             'ebooks': num('전자도서_합계')}
# 전국 중앙값: 장서·대출이 있는 공공도서관 전체 기준 (v2 보고서와 동일)
nv = lambda c: pd.to_numeric(st[c], errors='coerce')
okm = (nv('국내서_합계') + nv('국외서_합계') > 0) & (nv('인쇄자료대출_어린이_합계') + nv('인쇄자료대출_청소년_합계') + nv('인쇄자료대출_성인_합계') > 0)
D['stat']['ill_median'] = float(nv('상호대차의뢰 및 제공책수_제공')[okm].median())

# ---- 슬라이드 5: 예측 모델 (2025.12 정보 → 이후 9개월 대출, 실제 결과로 검증) ----
m = a[a['L2'].notna()].copy()
X = pd.DataFrame({
    '책나이': 2025 - m.pub, '보유개월': m.months, '누적대출': m.L, '누적월평균': m.L / m.months,
    '복본수': m.n, '같은책_누적대출': m.groupby('key')['L'].transform('sum'), '신간성': m.reg.dt.year - m.pub,
    '주제': m['주제분류번호'].str.extract(r'^\s*(\d)')[0].map(KDC).fillna('미분류').astype('category'),
    '이용대상': m['부가기호'].str.strip().str[:1].map(RD).fillna('기타').astype('category'),
})
y = m['y'].values
tr, te = next(GroupShuffleSplit(n_splits=1, test_size=0.3, random_state=0).split(X, y, groups=m['key']))
model = HistGradientBoostingRegressor(max_iter=300, learning_rate=0.08, categorical_features='from_dtype', random_state=0)
model.fit(X.iloc[tr], np.log1p(y[tr]))
pred = np.expm1(model.predict(X.iloc[te])).clip(min=0)
yt = y[te]
idle = pred < 0.05
one = X.iloc[te]['복본수'].values == 1
top_idx = np.argsort(-np.where(one, pred, -1))[:300]
D['model'] = {'train': int(len(tr)), 'test': int(len(te)), 'auc': float(roc_auc_score(yt > 0, pred)),
              'idle_pred': int(idle.sum()), 'idle_precision': float((yt[idle] == 0).mean()),
              'hot_pred_mean': float(yt[top_idx].mean()), 'hot_pred_6plus': float((yt[top_idx] >= 6).mean()),
              'one_mean': float(yt[one].mean())}

# ---- 제안 1 (스마트 복본): 같은 책 중 최근 9개월 동안 쉬고 있는 복본 (모든 권이 0회면 1권은 남김) ----
from statistics import NormalDist
kk = (a[a['L2'].notna() & (a.n >= 2)].groupby('key')
        .agg(n=('y', 'size'), idle=('y', lambda v: int((v == 0).sum())), tot=('y', 'sum')))
kk['movable'] = np.where(kk.tot == 0, kk.idle - 1, kk.idle).clip(min=0)
D['movable'] = int(kk.movable.sum())
D['movable_titles'] = int((kk.movable > 0).sum())

# ---- A/B 테스트 필요 표본 수 (유의수준 5%, 검정력 80%) ----
z = NormalDist().inv_cdf
za, zb = z(0.975), z(0.8)
p0 = (1 - D['model']['idle_precision']) * 3 / 9          # AI가 '쉴 책'으로 고른 책의 3개월 대출률(현재)
p1 = p0 * 3                                               # 재노출로 3배가 되는지 확인
pb = (p0 + p1) / 2
n1 = ((za * np.sqrt(2 * pb * (1 - pb)) + zb * np.sqrt(p0 * (1 - p0) + p1 * (1 - p1))) ** 2) / (p1 - p0) ** 2
D['ab_wake'] = {'p0': float(p0), 'p1': float(p1), 'n_per_group': int(np.ceil(n1))}
t = new[new.pub >= 2023].groupby('key').agg(n=('y', 'size'), y=('y', 'sum'))
per = t.y / t.n
delta = 0.3 * per.mean()                                  # 권당 대출 30% 차이를 잡아낼 수 있는 규모
n3 = 2 * (za + zb) ** 2 * per.var() / delta ** 2
D['ab_copy'] = {'mean': float(per.mean()), 'sd': float(per.std()), 'n_titles_per_group': int(np.ceil(n3))}

# ---- 문제 ②: 2년 이상 보유했는데 한 번도 대출되지 않은 장서 (2025년 12월 기준) ----
D['dead2y'] = int(((a.months >= 24) & (a.L == 0)).sum())

# ---- 표 1: 최근 9개월 대출 횟수 구간별 장서 vs 대출 비중 ----
bins = [-1, 0, 1, 2, 5, 10, 1000]
labels = ['0회', '1회', '2회', '3~5회', '6~10회', '11회+']
band = pd.cut(a['y'], bins=bins, labels=labels)
bt = a.groupby(band, observed=False)['y'].agg(['size', 'sum'])
D['bands'] = [{'band': k, 'stock': float(r['size'] / N), 'loan': float(r['sum'] / a['y'].sum())} for k, r in bt.iterrows()]

# ---- 표 2: 복본 감쇠 — 같은 조건의 신간, 3권 이상 vs 1권 ----
base_new = a[(a.reg.dt.year - a.pub).between(0, 1) & (a.reg.dt.year <= 2024) & a.pub.between(2021, 2024) & a['L2'].notna()]
D['decay_cmp'] = []
for age in [1, 2, 3, 4]:
    row = {'age': age}
    for lab, sub in [('multi', base_new[base_new.n >= 3]), ('single', base_new[base_new.n == 1])]:
        s_ = sub[(2025 - sub.pub) == age]['y']
        row[lab + '_per'] = float(s_.mean())
        row[lab + '_idle'] = float((s_ == 0).mean())
    D['decay_cmp'].append(row)

# ---- 표 3: 부산도서관 vs 부산·전국 중앙값 ----
def kpi(df_):
    nv_ = lambda c: pd.to_numeric(df_[c], errors='coerce')
    stock_ = nv_('국내서_합계') + nv_('국외서_합계')
    loan_ = nv_('인쇄자료대출_어린이_합계') + nv_('인쇄자료대출_청소년_합계') + nv_('인쇄자료대출_성인_합계')
    return pd.DataFrame({'기증 비율': nv_('연간증가자료_도서자료_기증') / (nv_('연간증가자료_도서자료_구입') + nv_('연간증가자료_도서자료_기증')),
                         '제적률': nv_('연간제적자료_도서자료') / stock_, '상호대차 제공': nv_('상호대차의뢰 및 제공책수_제공'),
                         '장서 회전율': loan_ / stock_, 'ok': (stock_ > 0) & (loan_ > 0), '지역': df_['지역'],
                         '이름': df_['도서관명'].astype(str).str.replace(' ', '')})
K = kpi(st)
K = K[K.ok]
me = K[K['이름'] == '부산도서관'].iloc[0]
cols3 = ['장서 회전율', '기증 비율', '제적률', '상호대차 제공']
D['peer'] = {'busan_lib': {c: float(me[c]) for c in cols3},
             'busan_med': {c: float(K[K['지역'] == '부산'][c].median()) for c in cols3},
             'nat_med': {c: float(K[c].median()) for c in cols3}}

# ---- 표 4: 로지스틱 회귀 (최근 9개월에 한 번이라도 빌려졌나) ----
from sklearn.linear_model import LogisticRegression
r_ = a[(a.reg.dt.year <= 2024) & a.pub.notna() & a['L2'].notna()].copy()
r_['책나이'] = pd.cut(2025 - r_.pub, [0, 2, 5, 10, 20, 200], labels=['1~2년', '3~5년', '6~10년', '11~20년', '21년+']).astype(str)
r_['복본'] = pd.cut(r_.n, [0, 1, 2, 3, 5, 1e9], labels=['1권', '2권', '3권', '4~5권', '6권+']).astype(str)
r_['이용대상'] = r_['부가기호'].str.strip().str[:1].map(RD).fillna('기타·미상')
r_['주제'] = r_['주제분류번호'].str.extract(r'^\s*(\d)')[0].map(KDC).fillna('미분류')
r_['등록'] = r_.reg.dt.year.astype(int).astype(str)
r_ = r_[r_['책나이'] != 'nan']
BASE_ = {'책나이': '1~2년', '복본': '1권', '이용대상': '교양', '주제': '문학', '등록': '2020'}
XL = pd.get_dummies(r_[list(BASE_)], prefix_sep='=').astype(np.float32)
XL = XL.drop(columns=[f'{k}={v}' for k, v in BASE_.items()])
yl = (r_['y'] > 0).astype(int)
lr = LogisticRegression(C=1e4, max_iter=3000).fit(XL, yl)
orr = dict(zip(XL.columns, np.exp(lr.coef_[0])))
pick_ = ['책나이=3~5년', '책나이=6~10년', '책나이=11~20년', '복본=2권', '복본=4~5권', '복본=6권+', '이용대상=아동', '이용대상=전문']
D['logit'] = {'n': int(len(r_)), 'auc': float(roc_auc_score(yl, lr.predict_proba(XL)[:, 1])),
              'rows': [{'var': k.split('=')[0], 'level': k.split('=')[1], 'or': float(orr[k])} for k in pick_]}

# ---- 표 5: AI 예측 성능 (단순 계산 vs 모델) ----
from scipy.stats import spearmanr
naive = (X['누적월평균'] * 9).values[te]
top = int(len(yt) * 0.01)
def perf(p):
    return {'mae': float(np.mean(np.abs(yt - p))), 'auc': float(roc_auc_score(yt > 0, p)),
            'top1': float(len(set(np.argsort(-yt)[:top]) & set(np.argsort(-p)[:top])) / top)}
D['model_cmp'] = {'naive': perf(naive), 'model': perf(pred)}

open(sys.argv[1], 'w', encoding='utf-8').write('window.FINAL = ' + json.dumps(D, ensure_ascii=False, indent=1) + ';\n')
print(json.dumps(D, ensure_ascii=False, indent=1))
