"""SQLAlchemy models for the Steam Store mock."""
from datetime import datetime
from sqlalchemy import create_engine, Column, Integer, String, Float, Boolean, Text, DateTime, ForeignKey, Table
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import relationship, sessionmaker

Base = declarative_base()

# Association tables
game_genres = Table('game_genres', Base.metadata,
    Column('game_id', Integer, ForeignKey('games.id'), primary_key=True),
    Column('genre_id', Integer, ForeignKey('genres.id'), primary_key=True)
)

game_tags = Table('game_tags', Base.metadata,
    Column('game_id', Integer, ForeignKey('games.id'), primary_key=True),
    Column('tag_id', Integer, ForeignKey('tags.id'), primary_key=True)
)

game_categories = Table('game_categories', Base.metadata,
    Column('game_id', Integer, ForeignKey('games.id'), primary_key=True),
    Column('category_id', Integer, ForeignKey('categories.id'), primary_key=True)
)

user_owned_games = Table('user_owned_games', Base.metadata,
    Column('user_id', Integer, ForeignKey('users.id'), primary_key=True),
    Column('game_id', Integer, ForeignKey('games.id'), primary_key=True)
)


class Game(Base):
    __tablename__ = 'games'

    id = Column(Integer, primary_key=True)
    title = Column(String(200), nullable=False)
    short_description = Column(Text)
    detailed_description = Column(Text)
    developer = Column(String(200))
    publisher = Column(String(200))
    price = Column(Float, default=0.0)
    discount_percent = Column(Integer, default=0)
    release_date = Column(String(50))
    header_image_url = Column(String(500))
    is_free = Column(Boolean, default=False)
    is_early_access = Column(Boolean, default=False)
    is_coming_soon = Column(Boolean, default=False)
    review_score = Column(Integer, default=0)  # percentage positive
    review_count = Column(Integer, default=0)
    recent_review_score = Column(Integer, default=0)
    recent_review_count = Column(Integer, default=0)
    platforms_windows = Column(Boolean, default=True)
    platforms_mac = Column(Boolean, default=False)
    platforms_linux = Column(Boolean, default=False)
    min_requirements = Column(Text)
    rec_requirements = Column(Text)
    created_at = Column(DateTime, default=datetime.utcnow)
    featured = Column(Boolean, default=False)
    featured_order = Column(Integer, default=0)

    genres = relationship('Genre', secondary=game_genres, back_populates='games')
    tags = relationship('Tag', secondary=game_tags, back_populates='games')
    categories = relationship('Category', secondary=game_categories, back_populates='games')
    screenshots = relationship('Screenshot', back_populates='game', cascade='all, delete-orphan')
    reviews = relationship('Review', back_populates='game', cascade='all, delete-orphan')

    @property
    def discounted_price(self):
        if self.discount_percent > 0:
            return round(self.price * (1 - self.discount_percent / 100), 2)
        return self.price

    @property
    def review_summary(self):
        if self.review_count == 0:
            return "No Reviews"
        if self.review_score >= 95:
            return "Overwhelmingly Positive"
        elif self.review_score >= 85:
            return "Very Positive"
        elif self.review_score >= 80:
            return "Positive"
        elif self.review_score >= 70:
            return "Mostly Positive"
        elif self.review_score >= 40:
            return "Mixed"
        elif self.review_score >= 20:
            return "Mostly Negative"
        elif self.review_score >= 10:
            return "Negative"
        else:
            return "Overwhelmingly Negative"

    @property
    def recent_review_summary(self):
        if self.recent_review_count == 0:
            return "No Recent Reviews"
        if self.recent_review_score >= 95:
            return "Overwhelmingly Positive"
        elif self.recent_review_score >= 85:
            return "Very Positive"
        elif self.recent_review_score >= 80:
            return "Positive"
        elif self.recent_review_score >= 70:
            return "Mostly Positive"
        elif self.recent_review_score >= 40:
            return "Mixed"
        elif self.recent_review_score >= 20:
            return "Mostly Negative"
        else:
            return "Negative"


class Genre(Base):
    __tablename__ = 'genres'

    id = Column(Integer, primary_key=True)
    name = Column(String(100), nullable=False, unique=True)
    slug = Column(String(100), nullable=False, unique=True)

    games = relationship('Game', secondary=game_genres, back_populates='genres')


class Tag(Base):
    __tablename__ = 'tags'

    id = Column(Integer, primary_key=True)
    name = Column(String(100), nullable=False, unique=True)
    slug = Column(String(100), nullable=False, unique=True)

    games = relationship('Game', secondary=game_tags, back_populates='tags')


class Category(Base):
    __tablename__ = 'categories'

    id = Column(Integer, primary_key=True)
    name = Column(String(100), nullable=False, unique=True)
    slug = Column(String(100), nullable=False, unique=True)
    description = Column(Text)

    games = relationship('Game', secondary=game_categories, back_populates='categories')


class Screenshot(Base):
    __tablename__ = 'screenshots'

    id = Column(Integer, primary_key=True)
    game_id = Column(Integer, ForeignKey('games.id'), nullable=False)
    url = Column(String(500), nullable=False)
    thumbnail_url = Column(String(500))
    order = Column(Integer, default=0)

    game = relationship('Game', back_populates='screenshots')


class User(Base):
    __tablename__ = 'users'

    id = Column(Integer, primary_key=True)
    username = Column(String(100), nullable=False, unique=True)
    display_name = Column(String(200))
    avatar_url = Column(String(500))
    password_hash = Column(String(200))  # mock, just stores plain text
    created_at = Column(DateTime, default=datetime.utcnow)

    owned_games = relationship('Game', secondary=user_owned_games)
    reviews = relationship('Review', back_populates='user')
    cart_items = relationship('CartItem', back_populates='user', cascade='all, delete-orphan')
    wishlist_items = relationship('WishlistItem', back_populates='user', cascade='all, delete-orphan')


class Review(Base):
    __tablename__ = 'reviews'

    id = Column(Integer, primary_key=True)
    game_id = Column(Integer, ForeignKey('games.id'), nullable=False)
    user_id = Column(Integer, ForeignKey('users.id'), nullable=False)
    recommended = Column(Boolean, nullable=False)
    content = Column(Text)
    hours_played = Column(Float, default=0)
    created_at = Column(DateTime, default=datetime.utcnow)
    helpful_count = Column(Integer, default=0)
    funny_count = Column(Integer, default=0)

    game = relationship('Game', back_populates='reviews')
    user = relationship('User', back_populates='reviews')


class CartItem(Base):
    __tablename__ = 'cart_items'

    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey('users.id'), nullable=False)
    game_id = Column(Integer, ForeignKey('games.id'), nullable=False)
    added_at = Column(DateTime, default=datetime.utcnow)

    user = relationship('User', back_populates='cart_items')
    game = relationship('Game')


class WishlistItem(Base):
    __tablename__ = 'wishlist_items'

    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey('users.id'), nullable=False)
    game_id = Column(Integer, ForeignKey('games.id'), nullable=False)
    added_at = Column(DateTime, default=datetime.utcnow)
    order = Column(Integer, default=0)

    user = relationship('User', back_populates='wishlist_items')
    game = relationship('Game')


def init_db(db_path='sqlite:///steam_store.db'):
    engine = create_engine(db_path)
    Base.metadata.create_all(engine)
    Session = sessionmaker(bind=engine)
    return engine, Session
