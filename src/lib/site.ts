export const asset = (name: string) => `${import.meta.env.BASE_URL}assets/${name}`;
export const githubUrl = 'https://github.com/justchenhao/EarthDataBench';
export const huggingFaceUrl = 'https://huggingface.co/datasets/justchenhao/EarthDataBench_pub';
export const paperUrl = 'https://arxiv.org/abs/2612.29183';
export const iclrUrl = 'https://openreview.net/forum?id=9phg9cFsPx';

export const formatNumber = (value: number | null, digits = 1) =>
  value === null ? 'N/A' : value.toFixed(digits);

