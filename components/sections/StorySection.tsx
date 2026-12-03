export function StorySection() {
  return (
    <section id="story">
      <div className="wrap">
        <h2 className="rv">A Dream That Became a Memory</h2>
        <p className="lede rv">
          Organized by the Students&apos; Union of Faculty of Computing,
          University of Sri Jayewardenepura. This is the second edition.
        </p>
        <div id="chaps">
          <div className="chap rv">
            <h3>About Us</h3>
            <p>
              The Students' Union of the Faculty of Computing was established to
              build a united and supportive university community. Through
              academic, cultural, sports, and social activities, the Students'
              Union creates opportunities for students to connect, showcase
              their talents, and build lasting friendships. Its initiatives
              include <span className="si">හීන ඉගිලෙන රෑ</span>, Vesak Dansal,
              Cyber Cup, and Synchronize Cup, bringing students together through
              shared experiences and a strong sense of unity.
            </p>
          </div>
          <div className="chap rv">
            <h3>Project Description</h3>
            <p>
              <span className="si">හීන ඉගිලෙන රෑ</span> is a celebration of
              creativity, passion, and artistic expression, organized by the
              Students&apos; Union of Faculty of Computing, University of Sri
              Jayewardenepura.
            </p>
            <p style={{ marginTop: ".7rem" }}>
              This special evening brings together the hidden talents of
              Computing undergraduates, showcasing their colours beyond the
              world of technology.
            </p>
            <p style={{ marginTop: ".7rem" }}>
              More than just a cultural event, it is a tribute to the dreams,
              talents, and creative spirits of young individuals, reminding us
              that behind every technical mind lies an artistic soul with a
              story to tell.
            </p>
          </div>
        </div>
        <blockquote className="big rv">
          Behind every technical mind lies an artistic soul.
        </blockquote>
        <p className="quote si rv">අපූර්ව හීන වල නොදුටු ඉසව් සොයා යන...</p>
      </div>
    </section>
  );
}
