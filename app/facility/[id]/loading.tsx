import styles from './page.module.css';

export default function FacilityLoading() {
  return (
    <div className={styles.container} aria-busy="true" aria-label="施設情報を読み込み中">
      <div
        style={{
          height: '20px',
          width: '220px',
          borderRadius: '6px',
          background: 'rgba(139, 98, 52, 0.12)',
          marginBottom: '0.85rem',
        }}
      />
      <div
        style={{
          height: '38px',
          width: '100%',
          borderRadius: '10px',
          background: 'rgba(139, 98, 52, 0.08)',
          marginBottom: '0.85rem',
        }}
      />
      <div
        className={styles.article}
        style={{
          padding: '1.5rem',
          minHeight: '360px',
          display: 'flex',
          flexDirection: 'column',
          gap: '1rem',
        }}
      >
        <div
          style={{
            height: '32px',
            width: '60%',
            borderRadius: '8px',
            background: 'rgba(139, 98, 52, 0.14)',
          }}
        />
        <div
          style={{
            height: '140px',
            width: '100%',
            borderRadius: '14px',
            background: 'rgba(139, 98, 52, 0.08)',
          }}
        />
        <div
          style={{
            height: '18px',
            width: '92%',
            borderRadius: '6px',
            background: 'rgba(139, 98, 52, 0.1)',
          }}
        />
        <div
          style={{
            height: '18px',
            width: '78%',
            borderRadius: '6px',
            background: 'rgba(139, 98, 52, 0.08)',
          }}
        />
      </div>
    </div>
  );
}
