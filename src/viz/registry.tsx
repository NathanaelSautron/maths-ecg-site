import type { ComponentType } from 'react';
import type { VizId } from './ids';
import { LoisDiscretes } from './LoisDiscretes';
import { PertesCredit } from './PertesCredit';
import { SommesRecurrence } from './SommesRecurrence';
import { PolynomeRacines } from './PolynomeRacines';
import { SuitesRecurrentes } from './SuitesRecurrentes';
import { ReplicationMatrice } from './ReplicationMatrice';
import { CourbeRendements } from './CourbeRendements';
import { LignesNiveau } from './LignesNiveau';
import { BasePlan } from './BasePlan';
import { ApplicationLineaire } from './ApplicationLineaire';
import { ProjecteurPlan } from './ProjecteurPlan';
import { DirectionsPropres } from './DirectionsPropres';
import { CauchySchwarz } from './CauchySchwarz';
import { ProjectionOrthogonale } from './ProjectionOrthogonale';
import { TheoremeSpectral } from './TheoremeSpectral';
import { GradientNiveau } from './GradientNiveau';
import { HessienneExtrema } from './HessienneExtrema';
import { LagrangeContrainte } from './LagrangeContrainte';
import { DensiteQuantile } from './DensiteQuantile';
import { CovarianceCorrelation } from './CovarianceCorrelation';
import { ConvolutionSomme } from './ConvolutionSomme';
import { ChaineMarkov } from './ChaineMarkov';
import { TlcConvergence } from './TlcConvergence';
import { IntervalleConfiance } from './IntervalleConfiance';
import { RegressionMco } from './RegressionMco';
import { VecteurGaussien } from './VecteurGaussien';
import { AcpAxes } from './AcpAxes';
import { KktContraintes } from './KktContraintes';
import { TaylorApprox } from './TaylorApprox';
import { TestHypothese } from './TestHypothese';
import { BrownienIto } from './BrownienIto';
import { GarchVolatilite } from './GarchVolatilite';
import { SerieSommePartielle } from './SerieSommePartielle';
import { ObligationConvexite } from './ObligationConvexite';
import { FrontiereMarkowitz } from './FrontiereMarkowitz';
import { SmlAlphaBeta } from './SmlAlphaBeta';
import { VarExpectedShortfall } from './VarExpectedShortfall';
import { MonteCarloConvergence } from './MonteCarloConvergence';
import { ArbreBinomial } from './ArbreBinomial';
import { BlackScholesGrecques } from './BlackScholesGrecques';
import { DeltaHedgingPnl } from './DeltaHedgingPnl';
import { JensenConvexite } from './JensenConvexite';
import { SommesRiemann } from './SommesRiemann';
import { IntegraleRiemann } from './IntegraleRiemann';
import { PortraitPhase } from './PortraitPhase';
import { BayesPopulation } from './BayesPopulation';
import { NewtonDichotomie } from './NewtonDichotomie';
import { VolatiliteGlissante } from './VolatiliteGlissante';
import { JointureTables } from './JointureTables';
import { ParcoursGraphe } from './ParcoursGraphe';
import { DescenteGradient } from './DescenteGradient';

/** Table des visualisations : tout identifiant de VIZ_IDS doit y figurer (vérifié par le typage). */
export const VIZ: Record<VizId, ComponentType> = {
  'lois-discretes': LoisDiscretes,
  'pertes-credit': PertesCredit,
  'sommes-recurrence': SommesRecurrence,
  'polynome-racines': PolynomeRacines,
  'suites-recurrentes': SuitesRecurrentes,
  'replication-matrice': ReplicationMatrice,
  'courbe-rendements': CourbeRendements,
  'lignes-niveau': LignesNiveau,
  'base-plan': BasePlan,
  'application-lineaire': ApplicationLineaire,
  'projecteur-plan': ProjecteurPlan,
  'directions-propres': DirectionsPropres,
  'cauchy-schwarz': CauchySchwarz,
  'projection-orthogonale': ProjectionOrthogonale,
  'theoreme-spectral': TheoremeSpectral,
  'gradient-niveau': GradientNiveau,
  'hessienne-extrema': HessienneExtrema,
  'lagrange-contrainte': LagrangeContrainte,
  'densite-quantile': DensiteQuantile,
  'covariance-correlation': CovarianceCorrelation,
  'convolution-somme': ConvolutionSomme,
  'chaine-markov': ChaineMarkov,
  'tlc-convergence': TlcConvergence,
  'intervalle-confiance': IntervalleConfiance,
  'regression-mco': RegressionMco,
  'vecteur-gaussien': VecteurGaussien,
  'acp-axes': AcpAxes,
  'kkt-contraintes': KktContraintes,
  'taylor-approx': TaylorApprox,
  'test-hypothese': TestHypothese,
  'brownien-ito': BrownienIto,
  'garch-volatilite': GarchVolatilite,
  'serie-somme-partielle': SerieSommePartielle,
  'obligation-convexite': ObligationConvexite,
  'frontiere-markowitz': FrontiereMarkowitz,
  'sml-alpha-beta': SmlAlphaBeta,
  'var-expected-shortfall': VarExpectedShortfall,
  'monte-carlo-convergence': MonteCarloConvergence,
  'arbre-binomial': ArbreBinomial,
  'black-scholes-grecques': BlackScholesGrecques,
  'delta-hedging-pnl': DeltaHedgingPnl,
  'jensen-convexite': JensenConvexite,
  'sommes-riemann': SommesRiemann,
  'integrale-riemann': IntegraleRiemann,
  'portrait-phase': PortraitPhase,
  'bayes-population': BayesPopulation,
  'newton-dichotomie': NewtonDichotomie,
  'volatilite-glissante': VolatiliteGlissante,
  'jointure-tables': JointureTables,
  'parcours-graphe': ParcoursGraphe,
  'descente-gradient': DescenteGradient,
};

export function Viz({ id }: { id: string }) {
  const C = (VIZ as Record<string, ComponentType | undefined>)[id];
  return C ? <C /> : <p className="callout err">Visualisation inconnue : {id}</p>;
}
