A federated classifier gets 910 out of 1,000 test examples right. A second report puts the accuracy of the same model at 75%. Both results can be correct.

## 1. Choose the unit of evaluation

Consider two clients with the following hypothetical test sets.

| Client | Examples | Correct | Accuracy |
| --- | ---: | ---: | ---: |
| A | 900 | 855 | 95% |
| B | 100 | 55 | 55% |

Sample an example uniformly from the pooled dataset. The probability of a correct prediction is $(855+55)/1000=91\%$. Sample a client uniformly first, then one of its examples. The probability becomes $(0.95+0.55)/2=75\%$.

Writing $n_i$ for client size and $p_i$ for accuracy makes the two sampling rules explicit.

$$
p_{\rm pooled}=\frac{\sum_i n_i p_i}{\sum_i n_i},
\qquad p_{\rm client}=\frac{1}{K}\sum_{i=1}^K p_i.
$$

Now imagine the model improves by five percentage points on B while A stays fixed. Pooled accuracy increases by just half a percentage point. Mean client accuracy increases by 2.5 points. The improvement is identical in both calculations. Its weight differs.

## 2. Match the split to the question

For a deployment on **new clients**, keep all examples from a given client together when splitting the data. A random split across individual examples can put the same client's patterns on both sides. The [grouped cross-validation guide](https://scikit-learn.org/stable/modules/cross_validation.html#cross-validation-iterators-for-grouped-data) describes how to keep groups disjoint.

For **future requests on known clients**, a time split within each client may be closer to deployment. Fit preprocessing on the training period, choose settings on validation data, then score the later test period once. For [personalized models](/personalized-federated-learning), specify how much adaptation data a new client receives before scoring.

A useful caption for a results table names the sampling unit, the split and the aggregation rule. Those three choices make the two accuracy numbers above easy to reconcile.
