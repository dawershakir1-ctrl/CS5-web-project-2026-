import { STATUS_LABEL } from '../utils/format';

export default function Badge({ status }) {
  return <span className={`badge badge-${status}`}>{STATUS_LABEL[status] || status}</span>;
}
