
import './Homepage.css';
import './MoviePage.css';

function MoviePage() {
    return (
        <div className="page">


            <main className="movie-details">

                <div className="movie-left">
                    <div className="movie-poster">
                        Poster
                    </div>

                    <div className="movie-information">
                        Information
                    </div>
                </div>

                <div className="movie-right">

                    <div className="movie-top">
                        <div className="movie-scores">
                            <div className="movie-score">
                                Score
                            </div>

                            <div className="your-score">
                                Your Score
                            </div>

                            <button className="movie-favorite">
                                ☆
                            </button>
                        </div>

                        <div className="movie-tags">
                            <div className="tags">Tags</div>
                            <div>Creator</div>
                            <div>Cast</div>
                        </div>
                    </div>

                    <section className="movie-synopsis">
                        Bio/Synopsis
                    </section>

                    <section className="movie-episodes">
                        Episodes

                        <div className="episode">
                            Episode 1
                        </div>
                    </section>

                </div>
            </main>
        </div>
    );
}

export default MoviePage;
