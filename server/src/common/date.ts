/** 서버가 실행 중인 컴퓨터의 시간대를 기준으로 YYYY-MM-DD를 만든다. */
export function getLocalYMD(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}
